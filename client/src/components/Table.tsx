import { CheckCircleIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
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
}

const Table = <T extends object>({
	className,
	fields,
	headers = {},
	data,
	rowKey,
	style,
	pagination = false,
	pageSize = 10,
	renderers = {},
}: TableProps<T>) => {
	const [currentPage, setCurrentPage] = useState(1);
	const totalPages = Math.ceil(data.length / pageSize);
	const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

	const paginatedData = pagination
		? data.slice((currentPage - 1) * pageSize, currentPage * pageSize)
		: data;

	const renderedFields =
		fields ||
		(data.length > 0
			? (Object.keys(data[0]) as Exclude<keyof T, symbol>[])
			: []);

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
		<div className={`flex flex-col w-full ${className ?? ""}`}>
			<div className="overflow-x-auto">
				<table className="table table-sm table-pin-rows w-max" style={style}>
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
			{pagination && totalPages > 1 && (
				<div className="join flex">
					<button
						type="button"
						className={`flex-1 btn join-item btn-sm ${currentPage === 1 ? "btn-disabled" : ""}`}
						disabled={currentPage === 1}
						onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
					>
						<ChevronLeft />
					</button>
					{pages.map((page) => (
						<button
							key={page}
							type="button"
							className={`flex-1 btn join-item btn-sm ${
								page === currentPage ? "btn-active" : ""
							}`}
							onClick={() => setCurrentPage(page)}
						>
							{page}
						</button>
					))}
					<button
						type="button"
						className={`flex-1 btn join-item btn-sm ${
							currentPage === totalPages ? "btn-disabled" : ""
						}`}
						disabled={currentPage === totalPages}
						onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
					>
						<ChevronRight />
					</button>
				</div>
			)}
		</div>
	);
};

export default Table;
