import { useState } from "react";
import { Bar } from "react-chartjs-2";
import { useGetAllActiveVoters } from "../../../api/state-controller/state-controller";

interface ActiveVoterChartField {
	label: string;
	description: string | null;
	value: number;
}

interface ActiveVoterChartProps {
	stateAbbr: string;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterChart = ({ stateAbbr }: ActiveVoterChartProps) => {
	const { data, isLoading, error } = useGetAllActiveVoters({
		stateAbbr,
	});

	const fields: ActiveVoterChartField[] = [
		{
			label: "Active Voters",
			description:
				"Total number of registered and active voters for the general election.",
			value:
				data?.reduce((acc, curr) => acc + (curr.totalActiveVoters ?? 0), 0) ??
				0,
		},
		{
			label: "Inactive Voters",
			description:
				"Total number of registered and inactive voters for the general election.",
			value:
				data?.reduce((acc, curr) => acc + (curr.totalInactiveVoters ?? 0), 0) ??
				0,
		},
		{
			label: "Total Registered Voters",
			description:
				"Total number of registered voters for the general election.",
			value:
				data?.reduce(
					(acc, curr) => acc + (curr.totalRegisteredVoters ?? 0),
					0,
				) ?? 0,
		},
		{
			label: "Other Voters",
			description:
				"Total number of registered and other voters for the general election.",
			value: data?.reduce((acc, curr) => acc + (curr.other ?? 0), 0) ?? 0,
		},
	];

	const [hoveredField, setHoveredField] =
		useState<ActiveVoterChartField | null>(null);

	return (
		<div className="card bg-base-200 shadow-sm">
			<figure className="min-h-80 p-4 pb-0">
				{isLoading && <div>Loading...</div>}
				{!!error && <div>Error loading data.</div>}
				{data && data.length === 0 && <div>No data available.</div>}
				{data && data.length > 0 && (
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
				)}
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
