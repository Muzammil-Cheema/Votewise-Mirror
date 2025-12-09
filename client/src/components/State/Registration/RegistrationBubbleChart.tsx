import { useGetCensusBlocksBubbleMap } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { useMap } from "react-leaflet";

interface RegistrationBubbleChartProps {
	state?: string;
	className?: string;
}

interface BubbleData {
	lat: number;
	lng: number;
	radius: number;
	color: string;
	total: number;
	rep: number;
	dem: number;
}

const getPartisanColor = (rep: number, dem: number) => {
	const total = rep + dem;
	if (total === 0) return "rgb(128, 128, 128)";

	const repRatio = rep / total;
	const demRatio = dem / total;

	if (repRatio > demRatio) {
		const intensity = Math.round(155 + 100 * repRatio);
		return `rgb(${intensity}, 50, 50)`;
	} else if (demRatio > repRatio) {
		const intensity = Math.round(155 + 100 * demRatio);
		return `rgb(50, 50, ${intensity})`;
	}
	return "rgb(128, 50, 128)";
};

// Native Leaflet canvas layer - bypasses React and clustering for max performance
const BubbleLayer = ({ bubbles }: { bubbles: BubbleData[] }) => {
	const map = useMap();
	const layerRef = useRef<L.LayerGroup | null>(null);

	useEffect(() => {
		if (!map || bubbles.length === 0) return;

		// Create a custom pane for bubbles above the overlay pane (z-index 400)
		if (!map.getPane("bubblePane")) {
			const pane = map.createPane("bubblePane");
			pane.style.zIndex = "450";
		}

		const layerGroup = L.layerGroup();
		// Use canvas renderer for performance with many points
		const canvasRenderer = L.canvas({ padding: 0.5, pane: "bubblePane" });

		for (const bubble of bubbles) {
			const marker = L.circleMarker([bubble.lat, bubble.lng], {
				renderer: canvasRenderer,
				radius: bubble.radius,
				fillColor: bubble.color,
				fillOpacity: 0.7,
				color: bubble.color,
				weight: 1,
			});

			marker.bindTooltip(
				`<div>
					<div>Total: ${bubble.total.toLocaleString()}</div>
					<div>R: ${bubble.rep.toLocaleString()}</div>
					<div>D: ${bubble.dem.toLocaleString()}</div>
				</div>`,
			);

			layerGroup.addLayer(marker);
		}

		map.addLayer(layerGroup);

		layerRef.current = layerGroup;

		return () => {
			if (layerRef.current) {
				map.removeLayer(layerRef.current);
				layerRef.current = null;
			}
		};
	}, [map, bubbles]);

	return null;
};

// GUI-18. Display voter registration bubble chart
export const RegistrationBubbleChart = ({
	state,
	className,
}: RegistrationBubbleChartProps) => {
	const { isLoading, data, error } = useGetCensusBlocksBubbleMap();

	const bubbles = useMemo(() => {
		if (!data) return [];

		const result: BubbleData[] = [];

		for (const block of data) {
			if (!block.centerLat || !block.centerLng) continue;

			const rep = block.repCount ?? 0;
			const dem = block.demCount ?? 0;
			const total = rep + dem;

			if (total === 0) continue;

			const color = getPartisanColor(rep, dem);
			const radius = Math.max(3, Math.log(total + 1) * 2);

			result.push({
				lat: block.centerLat,
				lng: block.centerLng,
				radius,
				color,
				total,
				rep,
				dem,
			});
		}

		return result;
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
					<BubbleLayer bubbles={bubbles} />
				</InteractiveMap>
			</DataGuard>
		</Card>
	);
};
