import type { BubbleDataPoint, ChartData } from "chart.js";
import { Bubble } from "react-chartjs-2";
import type { DropBoxStateComparisonDTO } from "../../api/votewise/openAPIDefinition.schemas";
import Card from "../Card";
import DataGuard from "../DataGuard";

interface DropBoxBubbleChartProps {
	className?: string;
	dropBoxData?: DropBoxStateComparisonDTO[];
	isLoading: boolean;
	error: unknown;
}

// Use case: GUI-24. Drop box voting bubble chart (required)
const DropBoxBubbleChart = ({
	className = "",
	dropBoxData = [],
	isLoading,
	error,
}: DropBoxBubbleChartProps) => {
	const bubbles =
		dropBoxData?.map((unit) => {
			const isRep = (unit.republicanVotingRate ?? 0) > 0.5;
			const color = isRep ? "rgba(220, 38, 38, 0.6)" : "rgba(37, 99, 235, 0.6)";
			const border = isRep ? "rgba(220, 38, 38, 1)" : "rgba(37, 99, 235, 1)";

			return {
				x: 100 * (unit.republicanVotingRate ?? 0),
				y: 100 * (unit.dropBoxVotingRate ?? 0),
				r: 10,
				county: unit.jurisdictionName,
				backgroundColor: color,
				borderColor: border,
			};
		}) ?? [];

	const chartData: ChartData<"bubble", BubbleDataPoint[], unknown> = {
		datasets: [
			{
				label: "EAVS Units (Counties)",
				data: bubbles,
				backgroundColor: bubbles.map((b) => b.backgroundColor),
				borderColor: bubbles.map((b) => b.borderColor),
				borderWidth: 1,
			},
		],
	};

	return (
		<Card
			className={`h-full ${className}`}
			feature={
				<DataGuard
					isLoading={isLoading}
					error={error}
					dataLength={bubbles.length}
				>
					<Bubble
						data={chartData}
						options={{
							responsive: true,
							maintainAspectRatio: false,
							plugins: {
								title: {
									display: true,
									text: "Republican Votes vs. Drop Box Votes (Maryland, 2024)",
								},
								tooltip: {
									callbacks: {
										label: (context) => {
											const p = context.raw as BubbleDataPoint & {
												county: string;
											};
											return `${p.county}: GOP=${p.x?.toFixed(
												2,
											)}%, Drop Box=${p.y?.toFixed(2)}%`;
										},
									},
								},
								legend: {
									display: false,
								},
							},
							scales: {
								x: {
									title: {
										display: true,
										text: "% Republican Votes",
									},
									min: 0,
									max: 100,
								},
								y: {
									title: {
										display: true,
										text: "% Drop Box Voting",
									},
									min: 0,
									max: 30,
								},
							},
						}}
					/>
				</DataGuard>
			}
		/>
	);
};

export default DropBoxBubbleChart;
