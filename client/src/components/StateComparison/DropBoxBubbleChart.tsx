import type { BubbleDataPoint, ChartData } from "chart.js";
import { Bubble } from "react-chartjs-2";
import type { DropBoxStateComparisonDTO } from "../../api/votewise/openAPIDefinition.schemas";
import Card from "../Card";

// // Each EAVS geographic unit (e.g., county)
// interface DropBoxUnitData {
// 	county: string;
// 	repVotes: number;
// 	demVotes: number;
// 	totalVotes: number;
// 	dropBoxVotes: number; // C6a
// }

// // Generate fake data for 50 counties
// const fakeData: DropBoxUnitData[] = Array.from({ length: 278 }, (_, i) => {
// 	const totalVotes = Math.floor(randomFloat(20000, 100000));
// 	const repShare = randomFloat(0.1, 0.9); // 10–90% Republican share
// 	const repVotes = Math.floor(totalVotes * repShare);
// 	const demVotes = totalVotes - repVotes;
// 	const dropBoxVotes = Math.floor(totalVotes * randomFloat(0.02, 0.18)); // 2–18% drop box usage

// 	return {
// 		county: `County ${i + 1}`,
// 		repVotes,
// 		demVotes,
// 		totalVotes,
// 		dropBoxVotes,
// 	};
// });

interface DropBoxBubbleChartProps {
	className?: string;
	dropBoxData?: DropBoxStateComparisonDTO[];
	isLoading: boolean;
	error: unknown;
}

// Use case: GUI – Drop Box Voting Bubble Chart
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
				<>
					{isLoading && <div>Loading...</div>}
					{!!error && <div>Error loading data.</div>}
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
				</>
			}
		/>
	);
};

export default DropBoxBubbleChart;
