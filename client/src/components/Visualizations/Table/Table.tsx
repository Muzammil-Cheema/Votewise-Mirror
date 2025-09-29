import type React from "react";
import "./Table.css";

export interface TableProps {
	title: string;
	headers: [string[], string[]]; // [rowHeaders, colHeaders]
	cells: (string | number)[][];
	style?: React.CSSProperties;
}

const Table: React.FC<TableProps> = ({ title, headers, cells, style }) => {
	const [rowHeaders, colHeaders] = headers;

	return (
		<div className="table-container" style={style}>
			<table className="custom-table">
				<thead>
					<tr>
						<th className="sticky-corner">{title}</th>
						{colHeaders.map((header) => (
							<th key={header} className="sticky-header">
								{header}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{cells.map((row, i) => (
						<tr key={rowHeaders[i]}>
							<th className="sticky-column">{rowHeaders[i]}</th>
							{row.map((cell, j) => (
								<td key={`${rowHeaders[i]}:${j}`}>{cell}</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};

export default Table;
