import type { Feature, GeoJsonProperties, Geometry } from "geojson";
import "./RegionDetails.css";
import { useState } from "react";
import Tabs from "../../Tabs";
import BarChart from "../../Visualizations/BarChart";
import type { TableProps } from "../../Visualizations/Table";
import Table from "../../Visualizations/Table";
import { Undo2 } from "lucide-react";

interface RegionDetailsProps {
	selectedState: Feature<Geometry, GeoJsonProperties> | null;
	selectedCounty: Feature<Geometry, GeoJsonProperties> | null;
	setSelectedState: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
	setSelectedCounty: React.Dispatch<
		React.SetStateAction<Feature<Geometry, GeoJsonProperties> | null>
	>;
}

const RegionDetails = ({
	selectedState,
	selectedCounty,
	setSelectedState,
	setSelectedCounty,
}: RegionDetailsProps) => {
	const [selectedTab, setSelectedTab] = useState<string>("demographics");

	const exitRegionDetails = () => {
		setSelectedState(null);
		setSelectedCounty(null);
	};

	return (
		<div
			className={`region-details ${selectedState ? "open" : ""} bg-white dark:bg-gray-800`}
		>
			<div className="w-full font-bold flex items-center">
				<div className="flex-1 text-start">
					<Undo2 className="cursor-pointer" onClick={exitRegionDetails} />
				</div>
				<div className="flex-1 text-center whitespace-nowrap">
					{selectedCounty ? `${selectedCounty.properties?.NAME} County, ` : ""}
					{selectedState?.properties?.NAME}
				</div>
				<div className="flex-1 text-end"></div>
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
