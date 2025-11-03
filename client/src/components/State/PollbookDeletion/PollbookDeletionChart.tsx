import { useState } from "react";
import { Bar } from "react-chartjs-2";
import { useGetPollbookDeletions } from "../../../api/votewise/state-controller/state-controller";
import Card from "../../Card";

interface PollbookDeletionChartField {
	label: string;
	description: string | null;
	value: number;
}

interface PollbookDeletionChartProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-8. Display 2024 EAVS pollbook deletions (preferred)
const PollbookDeletionChart = ({
	className = "",
	stateAbbr,
}: PollbookDeletionChartProps) => {
	const { data, isLoading, error } = useGetPollbookDeletions(stateAbbr);

	const fields: PollbookDeletionChartField[] = [
		{
			label: "Moved",
			description:
				"Total number of pollbook deletions due to voters moving out of the jurisdiction.",
			value: data?.reduce((acc, curr) => acc + (curr.moved ?? 0), 0) ?? 0,
		},
		{
			label: "Deceased",
			description:
				"Total number of pollbook deletions due to voters passing away.",
			value: data?.reduce((acc, curr) => acc + (curr.deceased ?? 0), 0) ?? 0,
		},
		{
			label: "Felony",
			description:
				"Total number of pollbook deletions due to felony convictions.",
			value: data?.reduce((acc, curr) => acc + (curr.felony ?? 0), 0) ?? 0,
		},
		{
			label: "Fail Response",
			description:
				"Total number of pollbook deletions due to failure to respond to a mailing or other contact attempt.",
			value:
				data?.reduce((acc, curr) => acc + (curr.failResponse ?? 0), 0) ?? 0,
		},
		{
			label: "Incompetent to Vote",
			description:
				"Total number of pollbook deletions due to voters being declared legally incompetent to vote.",
			value:
				data?.reduce((acc, curr) => acc + (curr.incompetentToVote ?? 0), 0) ??
				0,
		},
		{
			label: "Voter Request",
			description:
				"Total number of pollbook deletions due to voters requesting to be removed from the voter rolls.",
			value:
				data?.reduce((acc, curr) => acc + (curr.voterRequest ?? 0), 0) ?? 0,
		},
		{
			label: "Duplicate Records",
			description:
				"Total number of pollbook deletions due to duplicate voter records being identified and removed.",
			value:
				data?.reduce((acc, curr) => acc + (curr.duplicateRecords ?? 0), 0) ?? 0,
		},
	];

	fields.push({
		label: "Other",
		description:
			"Total number of pollbook deletions due to reasons not specified in other categories.",
		value:
			(data?.reduce((acc, curr) => acc + (curr.totalRemoved ?? 0), 0) ?? 0) -
			fields.reduce((acc, curr) => acc + curr.value, 0),
	});

	const [hoveredField, setHoveredField] =
		useState<PollbookDeletionChartField | null>(null);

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
					)}
				</>
			}
			title="Pollbook Deletions by Type"
			description={
				!hoveredField ? (
					"Reasons why voters were removed from registration rolls (pollbook deletions). Hover over a quantity to see its description."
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

export default PollbookDeletionChart;
