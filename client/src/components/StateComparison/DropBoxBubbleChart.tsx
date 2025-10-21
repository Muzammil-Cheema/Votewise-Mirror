import type { BubbleDataPoint, ChartData } from "chart.js";
import { Bubble } from "react-chartjs-2";
import { randomFloat } from "../../utils";
import Card from "../Card";

// Each EAVS geographic unit (e.g., county)
interface DropBoxUnitData {
	county: string;
	repVotes: number;
	demVotes: number;
	totalVotes: number;
	dropBoxVotes: number; // C6a
}

// Generate fake data for 50 counties
const fakeData: DropBoxUnitData[] = Array.from({ length: 278 }, (_, i) => {
	const totalVotes = Math.floor(randomFloat(20000, 100000));
	const repShare = randomFloat(0.1, 0.9); // 10–90% Republican share
	const repVotes = Math.floor(totalVotes * repShare);
	const demVotes = totalVotes - repVotes;
	const dropBoxVotes = Math.floor(totalVotes * randomFloat(0.02, 0.18)); // 2–18% drop box usage

	return {
		county: `County ${i + 1}`,
		repVotes,
		demVotes,
		totalVotes,
		dropBoxVotes,
	};
});

const fakeChartData: ChartData<"bubble", BubbleDataPoint[], unknown> = {
	datasets: [
		{
			label: "EAVS Units (Counties)",
			data: fakeData.map((d) => {
				const repPercent = (d.repVotes / d.totalVotes) * 100;
				const dropBoxPercent = (d.dropBoxVotes / d.totalVotes) * 100;
				const color =
					d.repVotes > d.demVotes
						? "rgba(220, 38, 38, 0.6)" // red
						: "rgba(37, 99, 235, 0.6)"; // blue

				return {
					x: repPercent,
					y: dropBoxPercent,
					r: Math.sqrt(d.totalVotes) / 20, // bubble radius
					county: d.county,
					backgroundColor: color,
				};
			}),
			backgroundColor: fakeData.map((d) =>
				d.repVotes > d.demVotes
					? "rgba(220, 38, 38, 0.6)"
					: "rgba(37, 99, 235, 0.6)",
			),
			borderColor: fakeData.map((d) =>
				d.repVotes > d.demVotes
					? "rgba(220, 38, 38, 1)"
					: "rgba(37, 99, 235, 1)",
			),
			borderWidth: 1,
		},
	],
};

interface DropBoxBubbleChartProps {
	className?: string;
}

// Use case: GUI – Drop Box Voting Bubble Chart
const DropBoxBubbleChart = ({ className = "" }: DropBoxBubbleChartProps) => {
	return (
		<Card
			className={className}
			feature={
				<Bubble
					data={fakeChartData}
					options={{
						responsive: true,
						maintainAspectRatio: false,
						plugins: {
							title: {
								display: true,
								text: "Republican Vote % vs. Drop Box Voting % (2024)",
							},
							tooltip: {
								callbacks: {
									label: (context) => {
										const p = context.raw as BubbleDataPoint & {
											county: string;
										};
										return `${p.county}: GOP=${p.x.toFixed(
											2,
										)}%, Drop Box=${p.y.toFixed(2)}%`;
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
									text: "% Drop Box Voting (C6a)",
								},
								min: 0,
								max: 20,
							},
						},
					}}
				/>
			}
		/>
	);
};

export default DropBoxBubbleChart;
