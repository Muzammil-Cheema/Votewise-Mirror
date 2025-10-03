import { Undo2 } from "lucide-react";
import { Bar } from "react-chartjs-2";
import { Link } from "react-router";

interface RegionDetailsProps {
	selectedState: string | null;
	selectedCounty: string | null;
	setSelectedState: React.Dispatch<React.SetStateAction<string | null>>;
	setSelectedCounty: React.Dispatch<React.SetStateAction<string | null>>;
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
			className={`${selectedState ? "" : "-translate-x-full"} transition-transform duration-500 ease-in-out absolute top-0 left-0 w-auto h-full z-[450] p-4 bg-base-300 flex flex-col gap-4`}
		>
			<div className="w-full font-bold flex items-center">
				<div className="flex-1 text-start">
					<Undo2 className="cursor-pointer" onClick={exitRegionDetails} />
				</div>
				<div className="flex-1 text-center whitespace-nowrap">
					{selectedCounty ? `${selectedCounty} County, ` : ""}
					{selectedState}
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

			{selectedState && (
				<div className="mt-auto flex flex-col gap-2">
					<Link to={`/state/${encodeURIComponent(selectedState)}?tab=Models`}>
						<button type="button" className="btn btn-primary w-full">
							Voting Equipment {selectedState} Report
						</button>
					</Link>
					<Link to={`/state/${encodeURIComponent(selectedState)}`}>
						<button type="button" className="btn btn-primary w-full">
							Full {selectedState} Report
						</button>
					</Link>
				</div>
			)}
		</div>
	);
};

export default RegionDetails;
