export interface TableProps<T> {
	fields: Exclude<keyof T, symbol>[];
	rowKey: Exclude<keyof T, symbol>;
	data: T[];
	style?: React.CSSProperties;
}

const Table = <T,>({ fields, data, rowKey, style }: TableProps<T>) => {
	return (
		<div className="overflow-x-auto w-full">
			<table
				className="min-w-full border border-gray-200 divide-y divide-gray-200 dark:border-gray-700 dark:divide-gray-700"
				style={style}
			>
				<thead className=" bg-gray-50 dark:bg-gray-800 sticky top-0 z-10">
					<tr>
						{fields.map((field) => (
							<th key={field} className="px-4 py-2 sticky top-0 text-left z-10">
								{field.toString()}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{data.map((row, rowIndex) => (
						<tr
							key={String(row[rowKey])}
							className={
								rowIndex % 2 === 0
									? "bg-white dark:bg-gray-900"
									: "bg-gray-50 dark:bg-gray-800"
							}
						>
							{fields.map((field) => (
								<td
									key={`${rowKey}:${field}`}
									className="px-4 py-2 text-sm text-gray-900 dark:text-gray-100"
								>
									{row[field] as React.ReactNode}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default Table;
