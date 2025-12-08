import {
	type Cell,
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type PaginationState,
	type SortingState,
	useReactTable,
} from "@tanstack/react-table";
import { useResizeObserver } from "@utils/useResizeObserver";
import {
	ArrowDownWideNarrow,
	ArrowUpNarrowWide,
	CheckCircleIcon,
	X,
} from "lucide-react";
import { useEffect, useState } from "react";

interface DataTableProps<T extends object> {
	className?: string;
	data: T[];
	columns: ColumnDef<T>[];
	pagination?: boolean;
	globalFilter?: boolean;
}

export const DataTable = <T extends object>({
	className = "",
	data,
	columns,
	pagination = true,
	globalFilter = false,
}: DataTableProps<T>) => {
	const [sorting, setSorting] = useState<SortingState>([]);

	const [paginationState, setPaginationState] = useState<PaginationState>({
		pageIndex: 0,
		pageSize: 10,
	});

	const [globalFilterState, setGlobalFilterState] = useState<string>("");

	const { ref, size } = useResizeObserver<HTMLDivElement>();

	// Calculate dynamic page size based on container height
	useEffect(() => {
		if (!pagination) {
			setPaginationState((prev) => ({
				...prev,
				pageSize: data.length,
			}));
			return;
		}
		if (size.height > 0) {
			// Estimated heights (adjust these based on your actual styling):
			const headerHeight = 48; // Height of the table header
			const paginationHeight = 52; // Height of the pagination footer
			const rowHeight = 48; // Approximate height of each table row

			const availableHeight = size.height - headerHeight - paginationHeight;
			const calculatedPageSize = Math.max(
				1,
				Math.floor(availableHeight / rowHeight),
			);

			setPaginationState((prev) => ({
				...prev,
				pageSize: calculatedPageSize,
			}));
		}
	}, [size.height, data.length, pagination]);

	const table = useReactTable({
		data,
		columns,
		state: {
			sorting,
			pagination: paginationState,
			globalFilter: globalFilterState,
		},
		onSortingChange: setSorting,
		onPaginationChange: setPaginationState,
		onGlobalFilterChange: setGlobalFilterState,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		globalFilterFn: "includesString",
	});

	const renderCell = (cell: Cell<T, unknown>) => {
		const value = cell.getValue();
		const isEmpty = value === null || value === undefined;
		const isNumber = typeof value === "number";
		const isBoolean = typeof value === "boolean";

		let content: React.ReactNode;
		let align: string | null = null;

		// --- Handle empty values ---
		if (isEmpty) {
			content = <span className="italic text-gray-500">N/A</span>;
		}
		// --- Handle booleans ---
		else if (isBoolean) {
			content = value ? <CheckCircleIcon /> : <X />;
			align = "text-center";
		}
		// --- Everything else uses flexRender ---
		else {
			content = flexRender(cell.column.columnDef.cell, cell.getContext());
		}

		// --- Numbers should be right-aligned ---
		if (isNumber) {
			align = "text-right";
		}

		return (
			<td key={cell.id} className={`whitespace-nowrap ${align ?? ""}`}>
				{content}
			</td>
		);
	};

	return (
		<div className="flex flex-col w-full h-full" ref={ref}>
			{/* Header + Scrollable Body */}
			<div className="flex-1 overflow-auto">
				<table
					className={`table table-zebra table-pin-rows w-full ${className}`}
				>
					<thead>
						{table.getHeaderGroups().map((hg) => (
							<tr key={hg.id}>
								{hg.headers.map((h) => (
									<th
										key={h.id}
										className="cursor-pointer select-none"
										onClick={h.column.getToggleSortingHandler()}
									>
										<div className="flex gap-2 items-center">
											{flexRender(h.column.columnDef.header, h.getContext())}

											{/* Sorting Icons */}
											{
												{
													asc: <ArrowUpNarrowWide />,
													desc: <ArrowDownWideNarrow />,
													false: null,
												}[h.column.getIsSorted()?.toString() ?? "false"]
											}
										</div>
									</th>
								))}
							</tr>
						))}
					</thead>

					<tbody>
						{table.getRowModel().rows.map((row) => (
							<tr key={row.id}>
								{row.getVisibleCells().map((cell) => renderCell(cell))}
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Sticky Pagination Footer */}
			{pagination && (
				<div className="sticky bottom-0 bg-base-200 p-2 flex items-center justify-between">
					<div className="flex gap-2">
						<button
							type="button"
							className="btn btn-sm"
							onClick={() => table.setPageIndex(0)}
							disabled={!table.getCanPreviousPage()}
						>
							&laquo; First
						</button>

						<button
							type="button"
							className="btn btn-sm"
							onClick={() => table.previousPage()}
							disabled={!table.getCanPreviousPage()}
						>
							&lsaquo; Prev
						</button>

						<button
							type="button"
							className="btn btn-sm"
							onClick={() => table.nextPage()}
							disabled={!table.getCanNextPage()}
						>
							Next &rsaquo;
						</button>

						<button
							type="button"
							className="btn btn-sm"
							onClick={() => table.setPageIndex(table.getPageCount() - 1)}
							disabled={!table.getCanNextPage()}
						>
							Last &raquo;
						</button>
					</div>

					{globalFilter && (
						<input
							type="text"
							className="input input-sm input-bordered w-full max-w-xs"
							placeholder="Search..."
							value={globalFilterState ?? ""}
							onChange={(e) => setGlobalFilterState(e.target.value)}
						/>
					)}

					<span className="text-sm">
						Page {table.getState().pagination.pageIndex + 1} of{" "}
						{table.getPageCount()}
					</span>
				</div>
			)}
		</div>
	);
};
