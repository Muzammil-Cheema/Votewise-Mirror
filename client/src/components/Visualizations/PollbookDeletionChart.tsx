import { useState } from "react";
import { Bar } from "react-chartjs-2";

interface PollbookDeletionChartField {
	label: string;
	description: string | null;
	value: number;
}

const fakeValues = Array.from({ length: 7 }, () =>
	Math.floor(Math.random() * 1000),
);

// Use case: GUI-8. Display 2024 EAVS pollbook deletions (preferred)
const PollbookDeletionChart = () => {
	const fields: PollbookDeletionChartField[] = [
		{
			label: "Moved",
			description:
				"Total number of pollbook deletions due to voters moving out of the jurisdiction.",
			value: fakeValues[0],
		},
		{
			label: "Death",
			description:
				"Total number of pollbook deletions due to voters passing away.",
			value: fakeValues[1],
		},
		{
			label: "Felony",
			description:
				"Total number of pollbook deletions due to felony convictions.",
			value: fakeValues[2],
		},
		{
			label: "Fail Response",
			description:
				"Total number of pollbook deletions due to failure to respond to a mailing or other contact attempt.",
			value: fakeValues[3],
		},
		{
			label: "Incompetent to Vote",
			description:
				"Total number of pollbook deletions due to voters being declared legally incompetent to vote.",
			value: fakeValues[4],
		},
		{
			label: "Voter Request",
			description:
				"Total number of pollbook deletions due to voters requesting to be removed from the voter rolls.",
			value: fakeValues[5],
		},
		{
			label: "Duplicate Records",
			description:
				"Total number of pollbook deletions due to duplicate voter records being identified and removed.",
			value: fakeValues[6],
		},
	];

	const [hoveredField, setHoveredField] =
		useState<PollbookDeletionChartField | null>(null);

	return (
		<div className="card bg-base-200 shadow-sm">
			<figure className="min-h-80 p-4 pb-0">
				<Bar
					data={{
						labels: fields.map((field) => field.label),
						datasets: [
							{
								label: "Deletions",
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
				<h2 className="card-title">Pollbook Deletions by Type</h2>
				<p>
					{!hoveredField ? (
						"Reasons why voters were removed from registration rolls (pollbook deletions). Hover over a quantity to see its description."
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

export default PollbookDeletionChart;
