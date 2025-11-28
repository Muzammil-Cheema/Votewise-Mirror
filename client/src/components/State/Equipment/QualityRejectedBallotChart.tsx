import type { BubbleDataPoint, ChartData } from "chart.js";
import { Chart } from "react-chartjs-2";
import Card from "../../Card";

interface QualityRejectedBallotChartData {
	county: string;
	equipmentQuality: number; // x-axis
	absenteeCounted: number;
	earlyInPerson: number;
	electionDay: number;
	provisionalCounted: number;
	rejectedMail: number; // C9a
	rejectedProvisional: number; // E1d
	rejectedUOCAVA: number; // B24a
}

const fakeData: QualityRejectedBallotChartData[] = Array.from(
	{ length: 50 },
	(_, i) => ({
		county: `County ${i + 1}`,
		equipmentQuality: Math.random() * 10,
		absenteeCounted: Math.floor(Math.random() * 5000),
		earlyInPerson: Math.floor(Math.random() * 3000),
		electionDay: Math.floor(Math.random() * 10000),
		provisionalCounted: Math.floor(Math.random() * 500),
		rejectedMail: Math.floor(Math.random() * 100),
		rejectedProvisional: Math.floor(Math.random() * 100),
		rejectedUOCAVA: Math.floor(Math.random() * 20),
	}),
);

const fakeChartData: ChartData<"bubble" | "line", BubbleDataPoint[], unknown> =
	{
		datasets: [
			{
				label: "Counties",
				data: fakeData.map((d) => {
					const total =
						d.absenteeCounted +
						d.earlyInPerson +
						d.electionDay +
						d.provisionalCounted;

					const rejectedTotal =
						d.rejectedMail + d.rejectedProvisional + d.rejectedUOCAVA;

					const rejectedPercent = total ? (rejectedTotal / total) * 100 : 0;

					return {
						x: d.equipmentQuality,
						y: rejectedPercent,
						r: Math.sqrt(total) / 10, // Bubble size scaled by total ballots counted
						county: d.county,
					};
				}),
				backgroundColor: "rgba(75, 192, 192, 0.6)",
			},
			{
				type: "line",
				label: "Republican Trend",
				data: [
					{ x: 0, y: 15 },
					{ x: 10, y: 5 },
				],
				borderColor: "rgba(255, 99, 132, 1)",
				borderWidth: 2,
				fill: false,
				pointRadius: 0,
			},
			{
				type: "line",
				label: "Democratic Trend",
				data: [
					{ x: 0, y: 5 },
					{ x: 10, y: 15 },
				],
				borderColor: "rgba(54, 162, 235, 1)",
				borderWidth: 2,
				fill: false,
				pointRadius: 0,
			},
		],
	};

interface QualityRejectedBallotChartProps {
	className?: string;
}

// Use case: GUI-25. Bubble chart for voting equipment quality and rejected ballots (required)
const QualityRejectedBallotChart = ({
	className = "",
}: QualityRejectedBallotChartProps) => {
	return (
		<Card
			className={className}
			feature={
				<Chart
					data={fakeChartData}
					type="bubble"
					options={{
						responsive: true,
						maintainAspectRatio: false,
						plugins: {
							title: {
								display: true,
								text: "Voting Equipment Quality vs. % Rejected Ballots (2024)",
							},
							tooltip: {
								callbacks: {
									label: (context) => {
										const p = context.raw as BubbleDataPoint & {
											county: string;
										};
										return `${p.county}: Quality=${p.x?.toFixed(
											2,
										)}, Rejected=${p.y?.toFixed(2)}%`;
									},
								},
							},
						},
						scales: {
							x: {
								title: {
									display: true,
									text: "Voting Equipment Quality (0 = low, 10 = high)",
								},
							},
							y: {
								title: {
									display: true,
									text: "% of Ballots Rejected",
								},
								min: 0,
							},
						},
					}}
				/>
			}
		/>
	);
};

export default QualityRejectedBallotChart;
