import "./RegionDetails.css";
import { useState } from "react";
import Tabs from "../../Tabs";
import BarChart from "../../Visualizations/BarChart";
import type { TableProps } from "../../Visualizations/Table";
import Table from "../../Visualizations/Table";

interface RegionDetailsProps {
	selectedState: string | null;
	selectedCounty: string | null;
}

const RegionDetails: React.FC<RegionDetailsProps> = ({
	selectedState,
	selectedCounty,
}) => {
	const [selectedTab, setSelectedTab] = useState<string>("demographics");

	return (
		<div className={`region-details-container ${selectedState ? "open" : ""}`}>
			<div className="region-details">
				<div className="w-full text-center font-bold">
					{selectedCounty ? `${selectedCounty} County, ` : ""}
					{selectedState}
				</div>
				<Tabs selectedTabKey={selectedTab} setSelectedTabKey={setSelectedTab}>
					<div key="demographics">Demographics</div>
					<div key="voter-registration">Voter Registration</div>
					<div key="election-results">Election Results</div>
				</Tabs>
				{selectedTab === "demographics" && (
					<>
						<Table {...tableProps} />
						<BarChart
							title="Voter Registration by Party"
							xAxisLabel="Year"
							yAxisLabel="Number of Voters"
							data={data}
							showSubBars={true}
						/>
					</>
				)}
			</div>
		</div>
	);
};

// Test Data

interface Test {
	ID: number;
	"Row 1": number;
	"Row 2": number;
	"Row 3": number;
}
const testObjects: Test[] = [
	{
		ID: 1,
		"Row 1": 1,
		"Row 2": 2,
		"Row 3": 3,
	},
	{
		ID: 2,
		"Row 1": 4,
		"Row 2": 5,
		"Row 3": 6,
	},
	{
		ID: 3,
		"Row 1": 7,
		"Row 2": 8,
		"Row 3": 9,
	},
];
const tableProps: TableProps<Test> = {
	fields: ["ID", "Row 1", "Row 2", "Row 3"],
	rowKey: "ID",
	data: testObjects,
};

const data = [
	{ label: "2018", values: [50, 30], subLabels: ["Dem", "Rep"] },
	{ label: "2019", values: [60, 25], subLabels: ["Dem", "Rep"] },
	{ label: "2020", values: [55, 35], subLabels: ["Dem", "Rep"] },
];

export default RegionDetails;
