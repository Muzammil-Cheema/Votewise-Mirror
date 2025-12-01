import { useGetCensusBlocksBubbleMap } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { useMemo } from "react";
import { CircleMarker, Tooltip } from "react-leaflet";

interface RegistrationBubbleChartProps {
	state?: string;
	className?: string;
}

// GUI-18. Display voter registration bubble chart
export const RegistrationBubbleChart = ({
	state,
	className,
}: RegistrationBubbleChartProps) => {
	const { isLoading, data, error } = useGetCensusBlocksBubbleMap();

	const bubbles = useMemo(() => {
		if (!data) return [];

		return data
			.filter((d) => d.centerLat && d.centerLng)
			.map((block) => {
				const rep = block.repCount ?? 0;
				const dem = block.demCount ?? 0;
				const total = rep + dem;

				if (total === 0) return null;

				// Calculate color based on partisan lean
				const repRatio = rep / total;
				const demRatio = dem / total;

				let color: string;
				if (repRatio > demRatio) {
					// Red for Republican lean, darker = stronger
					const intensity = Math.round(155 + 100 * repRatio);
					color = `rgb(${intensity}, 50, 50)`;
				} else if (demRatio > repRatio) {
					// Blue for Democrat lean, darker = stronger
					const intensity = Math.round(155 + 100 * demRatio);
					color = `rgb(50, 50, ${intensity})`;
				} else {
					color = "rgb(128, 50, 128)"; // Purple for even split
				}

				// Size based on total voters (log scale for better visualization)
				const radius = Math.max(3, Math.log(total + 1) * 2);

				return {
					key: block.geoid,
					lat: block.centerLat,
					lng: block.centerLng,
					radius,
					color,
					total,
					rep,
					dem,
				};
			})
			.filter(Boolean);
	}, [data]);

	const legend = (
		<div className="flex flex-col gap-2">
			<div className="flex gap-2 items-center">
				<div
					className="w-4 h-4 border-2"
					style={{ backgroundColor: "rgb(255, 50, 50)" }}
				/>
				<div>Republican</div>
			</div>
			<div className="flex gap-2 items-center">
				<div
					className="w-4 h-4 border-2"
					style={{ backgroundColor: "rgb(50, 50, 255)" }}
				/>
				<div>Democrat</div>
			</div>
		</div>
	);

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} dataLength={data?.length} error={error}>
				<InteractiveMap state={state ?? null} county={null} legend={legend}>
					{bubbles.map(
						(bubble) =>
							bubble?.lat &&
							bubble.lng && (
								<CircleMarker
									key={bubble.key}
									center={[bubble.lat, bubble.lng]}
									radius={bubble.radius}
									pathOptions={{
										fillColor: bubble.color,
										fillOpacity: 0.7,
										color: bubble.color,
										weight: 1,
									}}
								>
									<Tooltip>
										<div>
											<div>Total: {bubble.total.toLocaleString()}</div>
											<div>R: {bubble.rep.toLocaleString()}</div>
											<div>D: {bubble.dem.toLocaleString()}</div>
										</div>
									</Tooltip>
								</CircleMarker>
							),
					)}
				</InteractiveMap>
			</DataGuard>
		</Card>
	);
};
