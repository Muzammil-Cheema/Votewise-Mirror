import type { ChartData } from "chart.js";
import { Bar } from "react-chartjs-2";

const fakeData = ["2016", "2020", "2024"].reduce<
	Record<
		string,
		ChartData<"bar", (number | [number, number] | null)[], unknown>
	>
>((acc, year) => {
	acc[year] = {
		labels: [
			"DRE without VVPAT",
			"DRE with VVPAT",
			"Ballot Marking Device",
			"Scanner",
		],
		datasets: [
			{
				label: year,
				data: Array.from({ length: 4 }, () => Math.floor(Math.random() * 100)),
				backgroundColor: `hsl(${Math.floor(Math.random() * 360)}, 70%, 50%)`,
			},
		],
	};
	return acc;
}, {});

interface EquipmentTrendsProps {
	selectedState: string;
}

// Use case: GUI-14. Display voting equipment history for a state (required)
const EquipmentTrends = ({ selectedState }: EquipmentTrendsProps) => {
	return (
		<div className="flex-1 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
			{Object.entries(fakeData).map(([year, data]) => (
				<div className="card bg-base-200 shadow-sm" key={year}>
					<figure className="min-h-80 p-4 pb-0">
						<Bar data={data} />
					</figure>
					<div className="card-body">
						<h2 className="card-title">Voting Equipment in {year}</h2>
						<p>
							Distribution of voting equipment types used in {selectedState} in
							the {year}.
						</p>
					</div>
				</div>
			))}
		</div>
	);
};

export default EquipmentTrends;
