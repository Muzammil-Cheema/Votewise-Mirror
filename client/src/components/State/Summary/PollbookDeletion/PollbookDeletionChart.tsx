import { useGetPollbookDeletions } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { wrapText } from "@utils";
import { Bar } from "react-chartjs-2";

interface PollbookDeletionChartField {
	label: string;
	description: string | null;
	value: number;
}

interface PollbookDeletionChartProps {
	className?: string;
	state: string;
}

// Use case: GUI-8. Display 2024 EAVS pollbook deletions (preferred)
export const PollbookDeletionChart = ({
	className = "",
	state,
}: PollbookDeletionChartProps) => {
	const { data, isLoading, error } = useGetPollbookDeletions(state);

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

	return (
		<Card
			className={className}
			title="Pollbook Deletions by Type"
			description="Reasons why voters were removed from registration rolls (pollbook deletions). Hover over a bar to see its description."
		>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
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
						plugins: {
							tooltip: {
								position: "nearest",
								yAlign: "center",
								callbacks: {
									afterLabel: (context) => {
										const index = context.dataIndex;
										const description = fields[index]?.description;
										if (!description) return "";
										return wrapText(description);
									},
								},
							},
						},
					}}
				/>
			</DataGuard>
		</Card>
	);
};
