import type { ChartData } from "chart.js";
import { Line } from "react-chartjs-2";
import { useGetAllActiveVoters } from "../../api/votewise/state-controller/state-controller";
import Card from "../Card";

interface VoterRegistrationDataPoint {
	id: number;
	jurisdiction_name: string;
	voters_2016: number;
	voters_2020: number;
	voters_2024: number;
}

interface VoterRegistrationChartProps {
	className?: string;
	stateAbbr: string;
}

const VoterRegistrationChart = ({
	className = "",
	stateAbbr,
}: VoterRegistrationChartProps) => {
	const { data, isLoading, error } = useGetAllActiveVoters(stateAbbr);

	const jurisdictions = Array.from(
		new Map(
			(data ?? []).map((item) => [
				`${item.fipsCode ?? ""}-${item.jurisdictionName ?? ""}`,
				{
					fipsCode: item.fipsCode ?? "",
					jurisdictionName: item.jurisdictionName ?? "",
				},
			]),
		).values(),
	);

	const dataPoints: VoterRegistrationDataPoint[] = Array.from(jurisdictions)
		.map((jurisdiction, index) => {
			const voters_2016 =
				data?.find(
					(item) =>
						(item.fipsCode === jurisdiction.fipsCode ||
							item.jurisdictionName === jurisdiction.jurisdictionName) &&
						item.year === 2016,
				)?.totalRegisteredVoters || 0;
			const voters_2020 =
				data?.find(
					(item) =>
						(item.fipsCode === jurisdiction.fipsCode ||
							item.jurisdictionName === jurisdiction.jurisdictionName) &&
						item.year === 2020,
				)?.totalRegisteredVoters || 0;
			const voters_2024 =
				data?.find(
					(item) =>
						(item.fipsCode === jurisdiction.fipsCode ||
							item.jurisdictionName === jurisdiction.jurisdictionName) &&
						item.year === 2024,
				)?.totalRegisteredVoters || 0;

			const jurisdiction_name =
				data?.find(
					(item) =>
						(item.fipsCode === jurisdiction.fipsCode ||
							item.jurisdictionName === jurisdiction.jurisdictionName) &&
						item.year === 2024,
				)?.jurisdictionName || "Unknown";

			return {
				id: index,
				jurisdiction_name,
				voters_2016,
				voters_2020,
				voters_2024,
			};
		})
		.sort((a, b) => a.voters_2024 - b.voters_2024);

	const chartData: ChartData<"line", number[]> = {
		labels: dataPoints.map((point) => point.jurisdiction_name),
		datasets: [
			{
				label: "2024",
				data: dataPoints.map((point) => point.voters_2024),
				borderColor: "rgba(255, 159, 64, 1)",
				backgroundColor: "rgba(255, 159, 64, 0.2)",
			},
			{
				label: "2020",
				data: dataPoints.map((point) => point.voters_2020),
				borderColor: "rgba(153, 102, 255, 1)",
				backgroundColor: "rgba(153, 102, 255, 0.2)",
			},
			{
				label: "2016",
				data: dataPoints.map((point) => point.voters_2016),
				borderColor: "rgba(75, 192, 192, 1)",
				backgroundColor: "rgba(75, 192, 192, 0.2)",
			},
		],
	};

	return (
		<Card
			className={className}
			feature={
				<>
					{isLoading && <div>Loading...</div>}
					{!!error && <div>Error loading data.</div>}
					{data && data.length === 0 && <div>No data available.</div>}
					{data && data.length > 0 && (
						<Line
							data={chartData}
							options={{
								responsive: true,
								maintainAspectRatio: false,
								interaction: {
									mode: "index",
									intersect: false,
								},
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
										type: "logarithmic",
										title: {
											display: true,
											text: "Number of Registered Voters (log scale)",
										},
									},
								},
							}}
						/>
					)}
				</>
			}
		/>
	);
};

export default VoterRegistrationChart;
