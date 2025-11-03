import { useState } from "react";
import { Bar } from "react-chartjs-2";
import { useGetActiveVotersByYear } from "../../../api/votewise/state-controller/state-controller";
import Card from "../../Card";

interface ActiveVoterChartField {
	label: string;
	description: string | null;
	value: number;
}

interface ActiveVoterChartProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterChart = ({
	className = "",
	stateAbbr,
}: ActiveVoterChartProps) => {
	const { data, isLoading, error } = useGetActiveVotersByYear(stateAbbr, 2024);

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
		<Card
			className={className}
			feature={
				<>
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
				</>
			}
			title="Voters by Type"
			description={
				!hoveredField ? (
					"Hover over a quantity to see its description."
				) : (
					<>
						<span className="font-bold">{hoveredField.label}</span>:{" "}
						{hoveredField.description}
					</>
				)
			}
		/>
	);
};

export default ActiveVoterChart;
