import {
	CheckCircleIcon,
	ChevronLeft,
	ChevronRight,
	ChevronsLeft,
	ChevronsRight,
	X,
} from "lucide-react";
import { useState } from "react";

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
}

const Table = <T extends object>({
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
}: TableProps<T>) => {
	const [currentPage, setCurrentPage] = useState(1);
	const [rowsPerPage, setRowsPerPage] = useState(pageSize);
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
			return "text-right italic text-gray-500";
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

	return (
		<div className={`flex flex-col w-full ${className}`}>
			<div className="overflow-x-auto">
				<table className="table table-sm table-pin-rows w-full" style={style}>
					<thead>
						<tr>
							{renderedFields.map((field) => (
								<th key={field}>{headers[field] || field.toString()}</th>
							))}
						</tr>
					</thead>
					<tbody>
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
				<div className="flex justify-between items-center mt-auto p-4">
					<div className="flex items-center gap-2">
						<select
							className="select select-sm select-bordered"
							value={rowsPerPage}
							onChange={(e) => {
								setRowsPerPage(Number(e.target.value));
								setCurrentPage(1);
							}}
						>
							<option value={5}>5</option>
							<option value={10}>10</option>
							<option value={25}>25</option>
							<option value={50}>50</option>
							<option value={100}>100</option>
						</select>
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

export default Table;
