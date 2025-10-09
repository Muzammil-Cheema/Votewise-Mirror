import { useGetMailBallotsRejected } from "../../api/test-controller/test-controller";
import { useGeoJSON } from "../../contexts/GeoJSONContext";
import { fadeColor } from "../../utils";
import InteractiveMap from "../MapExplorer/InteractiveMap";

interface MailBallotRejectedChoroplethProps {
	selectedState: string;
	buckets?: number;
	color?: string;
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedChoropleth = ({
	className,
	selectedState,
	color = "#00ff00",
	stateAbbr,
}: MailBallotRejectedChoroplethProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected({
		stateAbbr,
	});

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		const match = data?.find(
			(item) =>
				item.fipscode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);
		const totalReceived =
			(match?.totalCounted ?? 0) + (match?.totalRejected ?? 0);
		const totalRejected = match?.totalRejected ?? 0;
		const percent = totalReceived === 0 ? 0 : totalRejected / totalReceived;
		acc[county.properties?.GEO_ID ?? ""] = percent;
		return acc;
	}, {});

	const shades = [0, 0.01, 0.02, 0.03, 0.04, 0.05];

	const getValueColor = (value: number) => {
		const normalizedValue = value / (shades.at(-1) ?? 1);
		if (Number.isNaN(normalizedValue)) return fadeColor(color, 0);
		if (normalizedValue <= 0) return fadeColor(color, 0);
		if (normalizedValue >= 1) return fadeColor(color, 1);
		return fadeColor(
			color,
			Math.round(normalizedValue * shades.length) / shades.length,
		);
	};

	return (
		<>
			{isLoading && <div>Loading...</div>}
			{!!error && <div>Error loading data.</div>}
			{data && data.length === 0 && <div>No data available.</div>}
			{data && data.length > 0 && (
				<InteractiveMap
					className={`card shadow-sm ${className ?? ""}`}
					selectedCounty={null}
					selectedState={selectedState}
					countyChoroplethData={countyChoroplethData}
					countyChoroplethColorScale={getValueColor}
				>
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-[445] flex flex-col gap-2">
						{shades.map((shade, index) => (
							<div key={shade} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: getValueColor(shade) }}
								></div>
								<div>
									{index === shades.length - 1
										? `>${Math.round(shade * 100)}%`
										: `${Math.round(shade * 100)}% - ${Math.round(
												shades[index + 1] * 100,
											)}%`}
								</div>
							</div>
						))}
					</div>
				</InteractiveMap>
			)}
		</>
	);
};

export default MailBallotRejectedChoropleth;
