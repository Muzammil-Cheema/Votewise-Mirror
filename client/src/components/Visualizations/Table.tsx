import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

export interface TableProps<T> {
	fields: Exclude<keyof T, symbol>[];
	headers?: Partial<Record<Exclude<keyof T, symbol>, string>>;
	rowKey: Exclude<keyof T, symbol>;
	data: T[];
	style?: React.CSSProperties;
	pagination?: boolean;
	pageSize?: number;
}

const Table = <T,>({
	fields,
	headers = {},
	data,
	rowKey,
	style,
	pagination = false,
	pageSize = 10,
}: TableProps<T>) => {
	const [currentPage, setCurrentPage] = useState(1);
	const totalPages = Math.ceil(data.length / pageSize);
	const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

	const paginatedData = pagination
		? data.slice((currentPage - 1) * pageSize, currentPage * pageSize)
		: data;

	return (
		<div className="w-full">
			<div className="overflow-x-auto w-full">
				<table className="table" style={style}>
					<thead>
						<tr>
							{fields.map((field) => (
								<th key={field}>{headers[field] || field.toString()}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{paginatedData.map((row) => (
							<tr key={String(row[rowKey])}>
								{fields.map((field) => (
									<td key={`${rowKey}:${field}`}>
										{row[field] as React.ReactNode}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{pagination && (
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
