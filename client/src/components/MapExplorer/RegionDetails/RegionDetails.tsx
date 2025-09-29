import "./RegionDetails.css";
import BarChart from "../../Visualizations/BarChart/BarChart";
import type { TableProps } from "../../Visualizations/Table/Table";
import Table from "../../Visualizations/Table/Table";

interface RegionDetailsProps {
	selectedState: string | null;
	selectedCounty: string | null;
}

const RegionDetails: React.FC<RegionDetailsProps> = ({
	selectedState,
	selectedCounty,
}) => {
	return (
		<div className={`region-details-container ${selectedState ? "open" : ""}`}>
			<div className="region-details">
				<ul>
					<li>Selected State: {selectedState}</li>
					<li>Selected County: {selectedCounty}</li>
				</ul>
				<Table {...tableProps} />
				<BarChart
					title="Voter Registration by Party"
					xAxisLabel="Year"
					yAxisLabel="Number of Voters"
					data={data}
					showSubBars={true}
				/>
			</div>
		</div>
	);
};

// Test Data
const cells: number[][] = [
	[1, 2, 3, 4],
	[5, 6, 7, 8],
	[9, 10, 11, 12],
];
const tableProps: TableProps = {
	title: "Test Table",
	headers: [
		["Row 1", "Row 2", "Row 3"],
		["Col 1", "Col 2", "Col 3", "Col 4"],
	],
	cells: cells,
};

const data = [
	{ label: "2018", values: [50, 30], subLabels: ["Dem", "Rep"] },
	{ label: "2019", values: [60, 25], subLabels: ["Dem", "Rep"] },
	{ label: "2020", values: [55, 35], subLabels: ["Dem", "Rep"] },
];

export default RegionDetails;
