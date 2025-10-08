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
	buckets = 6,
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
		const sum =
			[
				match?.c9a,
				match?.c9b,
				match?.c9c,
				match?.c9d,
				match?.c9e,
				match?.c9f,
				match?.c9g,
				match?.c9h,
				match?.c9i,
				match?.c9j,
				match?.c9k,
				match?.c9l,
				match?.c9m,
				match?.c9n,
				match?.c9o,
				match?.c9p,
				match?.c9q,
			].reduce((a, b) => (a ?? 0) + (b ?? 0), 0) ?? 0;
		acc[county.properties?.GEO_ID ?? ""] = sum / 50;
		return acc;
	}, {});

	const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));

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
					countyChoroplethColorScale={(value) =>
						fadeColor(color, Math.round(value * buckets) / buckets)
					}
				>
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-[445] flex flex-col gap-2">
						{shades.map((shade) => (
							<div key={shade} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: fadeColor(color, shade) }}
								></div>
								<div>{Math.round(shade * 100)}%</div>
							</div>
						))}
					</div>
				</InteractiveMap>
			)}
		</>
	);
};

export default MailBallotRejectedChoropleth;
