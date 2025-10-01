import type { Feature, GeoJsonProperties, Geometry } from "geojson";
import "./RegionDetails.css";
import { Undo2 } from "lucide-react";
import { Bar } from "react-chartjs-2";
import { Link } from "react-router";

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
	const exitRegionDetails = () => {
		setSelectedState(null);
		setSelectedCounty(null);
	};

	return (
		<div
			className={`region-details ${selectedState ? "open" : ""} bg-white dark:bg-gray-800 flex flex-col gap-4`}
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

			<div className="flex flex-col gap-2">
				<h3 className="font-bold">Voting History</h3>
				<Bar
					style={{ minWidth: "512px" }}
					data={{
						labels: ["2016", "2020", "2024"],
						datasets: [
							{
								label: "Dem",
								data: [
									Math.random() * 100,
									Math.random() * 100,
									Math.random() * 100,
								],
								backgroundColor: "rgba(54, 162, 235, 0.7)",
							},
							{
								label: "Rep",
								data: [
									Math.random() * 100,
									Math.random() * 100,
									Math.random() * 100,
								],
								backgroundColor: "rgba(255, 99, 132, 0.7)",
							},
						],
					}}
					options={{
						responsive: true,
						scales: { y: { beginAtZero: true, max: 100 } },
					}}
				/>
			</div>
			<div className="flex flex-col gap-2">
				<h3 className="font-bold">Turnout History</h3>
				<Bar
					style={{ minWidth: "512px" }}
					data={{
						labels: ["2016", "2020", "2024"],
						datasets: [
							{
								label: "Turnout %",
								data: [
									Math.random() * 100,
									Math.random() * 100,
									Math.random() * 100,
								],
								backgroundColor: "rgba(150, 150, 150, 0.7)",
							},
						],
					}}
					options={{
						responsive: true,
						scales: { y: { beginAtZero: true, max: 100 } },
					}}
				/>
			</div>

			<Link
				to={`/state/${encodeURIComponent(selectedState?.properties?.NAME)}`}
				className="mt-auto"
			>
				<button type="button" className="w-full">
					Full {selectedState?.properties?.NAME} Report
				</button>
			</Link>
		</div>
	);
};

export default RegionDetails;
