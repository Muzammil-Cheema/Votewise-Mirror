export interface TableProps<T> {
	fields: Exclude<keyof T, symbol>[];
	rowKey: Exclude<keyof T, symbol>;
	data: T[];
	style?: React.CSSProperties;
}

const Table = <T,>({ fields, data, rowKey, style }: TableProps<T>) => {
	return (
		<div className="overflow-x-auto">
			<table className="table" style={style}>
				<thead>
					<tr>
						{fields.map((field) => (
							<th key={field}>{field.toString()}</th>
						))}
					</tr>
				</thead>
				<tbody>
					{data.map((row) => (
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
	);
};

export default Table;
