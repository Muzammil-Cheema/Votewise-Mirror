import type { ChartData } from "chart.js";
import { Line } from "react-chartjs-2";
import Card from "../Card";

interface VoterRegistrationDataPoint {
	id: number;
	county: string;
	voters_2016: number;
	voters_2020: number;
	voters_2024: number;
}

const fakeData: VoterRegistrationDataPoint[] = Array.from(
	{ length: 100 },
	(_, i) => {
		const voters_2024 = Math.floor(Math.random() * 10000) + 1000;
		return {
			id: i + 1,
			county: `County ${i + 1}`,
			voters_2016: voters_2024 + Math.floor((Math.random() - 0.5) * 1500),
			voters_2020: voters_2024 + Math.floor((Math.random() - 0.5) * 1500),
			voters_2024,
		};
	},
).sort((a, b) => a.voters_2024 - b.voters_2024);

const fakeChartData: ChartData<"line", number[], unknown> = {
	labels: fakeData.map((d) => d.county),
	datasets: [
		{
			data: fakeData.map((d) => d.voters_2016),
			label: "2016",
			borderColor: "rgba(75, 192, 192, 1)",
		},
		{
			data: fakeData.map((d) => d.voters_2020),
			label: "2020",
			borderColor: "rgba(153, 102, 255, 1)",
		},
		{
			data: fakeData.map((d) => d.voters_2024),
			label: "2024",
			borderColor: "rgba(255, 159, 64, 1)",
		},
	],
};

interface VoterRegistrationChartProps {
	className?: string;
}

const VoterRegistrationChart = ({
	className = "",
}: VoterRegistrationChartProps) => {
	return (
		<Card
			className={className}
			feature={
				<Line
					data={fakeChartData}
					options={{
						responsive: true,
						maintainAspectRatio: false,
						plugins: {
							title: {
								display: true,
								text: "Registered Voters by Jurisdiction (2016-2024)",
							},
						},
						scales: {
							x: {
								title: {
									display: true,
									text: "Jurisdictions (sorted by 2024 size)",
								},
							},
							y: {
								title: {
									display: true,
									text: "Number of Registered Voters",
								},
							},
						},
					}}
				/>
			}
		/>
	);
};

export default VoterRegistrationChart;
