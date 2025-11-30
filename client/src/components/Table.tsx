import {
	CheckCircleIcon,
	ChevronLeft,
	ChevronRight,
	ChevronsLeft,
	ChevronsRight,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface TableProps<T extends object> {
	fields?: Exclude<keyof T, symbol>[];
	headers?: Partial<Record<Exclude<keyof T, symbol>, string>>;
	rowKey: Exclude<keyof T, symbol>;
	data: T[];
	style?: React.CSSProperties;
	className?: string;
	pagination?: boolean;
	pageSize?: number;
	renderers?: Partial<
		Record<
			Exclude<keyof T, symbol>,
			(value: unknown, row: T) => React.ReactNode
		>
	>;
	showAllNullColumns?: boolean;
	children?: React.ReactNode;
}

export const Table = <T extends object>({
	className = "",
	fields,
	headers = {},
	data,
	rowKey,
	style,
	pagination = false,
	pageSize = 10,
	renderers = {},
	showAllNullColumns = false,
	children,
}: TableProps<T>) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const tbodyRef = useRef<HTMLTableSectionElement>(null);
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(pageSize);
	const [hasCalculatedInitialSize, setHasCalculatedInitialSize] =
		useState(false);

	const totalPages = Math.ceil(data.length / rowsPerPage);

	// Calculate the range of pages to display
	const maxVisiblePages = 5;
	const getPageRange = () => {
		const halfRange = Math.floor(maxVisiblePages / 2);
		let startPage = Math.max(1, currentPage - halfRange);
		const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

		// Adjust start if we're near the end
		if (endPage - startPage < maxVisiblePages - 1) {
			startPage = Math.max(1, endPage - maxVisiblePages + 1);
		}

		return Array.from(
			{ length: endPage - startPage + 1 },
			(_, i) => startPage + i,
		);
	};

	const pages = getPageRange();

	const paginatedData = pagination
		? data.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)
		: data;

	// One-time initial auto-fit calculation (always enabled for paginated tables)
	useEffect(() => {
		if (
			!pagination ||
			hasCalculatedInitialSize ||
			!containerRef.current ||
			!tbodyRef.current
		) {
			return;
		}

		const calculateInitialPageSize = () => {
			const container = containerRef.current;
			const tbody = tbodyRef.current;
			if (!container || !tbody) return;

			// Get the actual available height
			const containerHeight = container.clientHeight;

			// Get heights of other elements
			const paginationControls = container.querySelector(
				".pagination-controls",
			) as HTMLElement;
			const thead = container.querySelector("thead") as HTMLElement;

			const paginationHeight = paginationControls?.offsetHeight || 0;
			const headerHeight = thead?.offsetHeight || 0;

			// Available height for rows
			const availableHeight =
				containerHeight - paginationHeight - headerHeight - 8; // 8px padding

			// Measure actual row height from first rendered row
			const firstRow = tbody.querySelector("tr");
			if (!firstRow) return;

			const rowHeight = firstRow.offsetHeight;

			// Calculate how many rows can fit
			const calculated = Math.max(1, Math.floor(availableHeight / rowHeight));

			setRowsPerPage(calculated);
			setHasCalculatedInitialSize(true);
			setCurrentPage(1);
		};

		// Initial calculation after a short delay to ensure layout is ready
		const timeoutId = setTimeout(calculateInitialPageSize, 100);

		return () => {
			clearTimeout(timeoutId);
		};
	}, [pagination, hasCalculatedInitialSize]);

	// Determine which fields to render
	const fieldsToRender =
		fields ||
		(data.length > 0
			? (Object.keys(data[0]) as Exclude<keyof T, symbol>[])
			: []);
	// Filter out columns where all values are null/undefined, unless showAllNullColumns is true
	const allNullColumns = showAllNullColumns
		? []
		: fieldsToRender.filter((field) => {
				return paginatedData.every(
					(row) => row[field] === null || row[field] === undefined,
				);
			});
	// Final list of fields to render
	const renderedFields = fieldsToRender.filter(
		(field) => !allNullColumns.includes(field),
	);

	const getCellClass = (value: unknown) => {
		if (value === null || value === undefined)
			return "text-center italic text-gray-500";
		switch (typeof value) {
			case "boolean":
				return "flex justify-center items-center h-full";
			case "number":
				return "text-right";
			case "string":
				return "text-left";
			default:
				return "text-left";
		}
	};

	// Calculate row range for display
	const startRow = data.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1;
	const endRow = Math.min(currentPage * rowsPerPage, data.length);
	const totalRows = data.length;

	return (
		<div
			ref={containerRef}
			className={`flex flex-col w-full h-full ${className}`}
		>
			{children && <div className="flex p-2 bg-base-100">{children}</div>}
			<div className="overflow-x-auto flex-1">
				<table className="table table-sm table-pin-rows w-full" style={style}>
					<thead>
						<tr>
							{renderedFields.map((field) => (
								<th key={field}>{headers[field] || field.toString()}</th>
							))}
						</tr>
					</thead>
					<tbody ref={tbodyRef}>
						{paginatedData.map((row) => (
							<tr key={String(row[rowKey])}>
								{renderedFields.map((field) => (
									<td
										key={`${rowKey}:${field}`}
										className={getCellClass(row[field])}
									>
										{(() => {
											if (renderers[field])
												return renderers[field](row[field], row);
											if (row[field] === null || row[field] === undefined)
												return "N/A";
											if (row[field] === true) return <CheckCircleIcon />;
											if (row[field] === false) return <X />;
											return String(row[field]);
										})()}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{pagination && (
				<div className="pagination-controls flex justify-between items-center mt-auto p-4 gap-4">
					<div className="flex items-center gap-2">
						<input
							type="number"
							className="input input-sm input-bordered w-20"
							min={1}
							max={data.length}
							value={rowsPerPage}
							onChange={(e) => {
								const value = Math.max(
									1,
									Math.min(data.length, Number(e.target.value) || 1),
								);
								setRowsPerPage(value);
								setCurrentPage(1);
							}}
						/>
						<span className="text-sm text-base-content/60">rows</span>
					</div>
					<div className="text-sm text-base-content/60">
						{startRow}-{endRow} of {totalRows} rows
					</div>
					<div className="join">
						<button
							type="button"
							className={`btn join-item btn-sm ${currentPage === 1 ? "btn-disabled" : ""}`}
							disabled={currentPage === 1}
							onClick={() => setCurrentPage(1)}
							title="First page"
						>
							<ChevronsLeft />
						</button>
						<button
							type="button"
							className={`btn join-item btn-sm ${currentPage === 1 ? "btn-disabled" : ""}`}
							disabled={currentPage === 1}
							onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
							title="Previous page"
						>
							<ChevronLeft />
						</button>
						{pages.map((page) => (
							<button
								key={page}
								type="button"
								className={`btn join-item btn-sm ${
									page === currentPage ? "btn-active" : ""
								}`}
								onClick={() => setCurrentPage(page)}
							>
								{page}
							</button>
						))}
						<button
							type="button"
							className={`btn join-item btn-sm ${
								currentPage === totalPages ? "btn-disabled" : ""
							}`}
							disabled={currentPage === totalPages}
							onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
							title="Next page"
						>
							<ChevronRight />
						</button>
						<button
							type="button"
							className={`btn join-item btn-sm ${
								currentPage === totalPages ? "btn-disabled" : ""
							}`}
							disabled={currentPage === totalPages}
							onClick={() => setCurrentPage(totalPages)}
							title="Last page"
						>
							<ChevronsRight />
						</button>
					</div>
				</div>
			)}
		</div>
	);
};
