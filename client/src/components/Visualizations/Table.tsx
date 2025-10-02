import { CheckCircleIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useState } from "react";

export interface TableProps<T extends object> {
	fields?: Exclude<keyof T, symbol>[];
	headers?: Partial<Record<Exclude<keyof T, symbol>, string>>;
	rowKey: Exclude<keyof T, symbol>;
	data: T[];
	style?: React.CSSProperties;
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

	return (
		<div className="w-full h-full">
			<div className="overflow-x-auto w-full h-full">
				<table className="table table-pin-rows h-full" style={style}>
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
									<td key={`${rowKey}:${field}`}>
										{(() => {
											if (renderers[field])
												return renderers[field](row[field], row);
											if (row[field] === true) return <CheckCircleIcon />;
											if (row[field] === false) return <X />;
											return String(row[field]);
										})()}
									</td>
								))}
							</tr>
						))}
					</tbody>
					{pagination && totalPages > 1 && (
						<tfoot>
							<tr>
								<td colSpan={renderedFields.length}>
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
											onClick={() =>
												setCurrentPage((p) => Math.min(totalPages, p + 1))
											}
										>
											<ChevronRight />
										</button>
									</div>
								</td>
							</tr>
						</tfoot>
					)}
				</table>
			</div>
		</div>
	);
};

export default Table;
