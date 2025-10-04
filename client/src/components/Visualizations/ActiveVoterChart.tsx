import { useState } from "react";
import { Bar } from "react-chartjs-2";

interface ActiveVoterChartField {
	label: string;
	description: string | null;
	value: number;
}

const fakeValues = Array.from({ length: 3 }, () =>
	Math.floor(Math.random() * 1000),
);

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterChart = () => {
	const fields: ActiveVoterChartField[] = [
		{
			label: "Active Voters",
			description:
				"Total number of registered and active voters for the general election.",
			value: fakeValues[0],
		},
		{
			label: "Inactive Voters",
			description:
				"Total number of registered and inactive voters for the general election.",
			value: fakeValues[1],
		},
		{
			label: "Total Registered Voters",
			description:
				"Total number of registered voters for the general election.",
			value: fakeValues[2],
		},
	];

	const [hoveredField, setHoveredField] =
		useState<ActiveVoterChartField | null>(null);

	return (
		<div className="card bg-base-200 shadow-sm">
			<figure className="min-h-80 p-4 pb-0">
				<Bar
					data={{
						labels: fields.map((field) => field.label),
						datasets: [
							{
								label: "Voters",
								data: fields.map((field) => field.value),
								backgroundColor: "rgba(150, 150, 150, 0.7)",
							},
						],
					}}
					options={{
						responsive: true,
						maintainAspectRatio: false,
						onHover: (_event, chartElement) => {
							if (chartElement.length > 0) {
								const index = chartElement[0].index;
								if (index === undefined || !fields[index]?.description) {
									setHoveredField(null);
									return;
								}
								if (hoveredField?.label !== fields[index].label)
									setHoveredField(fields[index]);
							} else setHoveredField(null);
						},
					}}
				/>
			</figure>
			<div className="card-body">
				<h2 className="card-title">Voters by Type</h2>
				<p>
					{!hoveredField ? (
						"Hover over a quantity to see its description."
					) : (
						<>
							<span className="font-bold">{hoveredField.label}</span>:{" "}
							{hoveredField.description}
						</>
					)}
				</p>
			</div>
		</div>
	);
};

export default ActiveVoterChart;
