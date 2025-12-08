import { useGetActiveVotersByYear } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { wrapText } from "@utils";
import { Bar } from "react-chartjs-2";

interface ActiveVoterChartField {
	label: string;
	description: string | null;
	value: number;
}

interface ActiveVoterChartProps {
	className?: string;
	state: string;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
export const ActiveVoterChart = ({
	className = "",
	state,
}: ActiveVoterChartProps) => {
	const { data, isLoading, error } = useGetActiveVotersByYear(state, 2024);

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

	return (
		<Card
			className={className}
			title="Voters by Type"
			description="Hover over a bar to see its description."
		>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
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
