import React from "react";
import "./Table.css";

export interface TableProps {
    title: string;
    headers: [string[], string[]]; // [rowHeaders, colHeaders]
    cells: (string | number)[][];
}

const Table: React.FC<TableProps> = ({ title, headers, cells }) => {
  const [rowHeaders, colHeaders] = headers;

  return (
    <div className="table-container">
      <table className="custom-table">
        <thead>
          <tr>
            <th className="sticky-corner">{title}</th> {/* empty corner */}
            {colHeaders.map((header, i) => (
              <th key={i} className="sticky-header">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cells.map((row, i) => (
            <tr key={i}>
              <th className="sticky-column">{rowHeaders[i]}</th>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
