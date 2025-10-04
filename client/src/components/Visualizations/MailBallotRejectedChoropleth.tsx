import { useGeoJSON } from "../../contexts/GeoJSONContext";
import { fadeColor } from "../../utils";
import InteractiveMap from "../MapExplorer/InteractiveMap";

interface MailBallotRejectedChoroplethProps {
	selectedState: string;
	buckets?: number;
	color?: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedChoropleth = ({
	selectedState,
	buckets = 6,
	color = "#00ff00",
}: MailBallotRejectedChoroplethProps) => {
	const { getCountiesInState } = useGeoJSON();
	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		acc[county.properties?.GEO_ID ?? ""] = Math.random();
		return acc;
	}, {});

	const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));

	return (
		<InteractiveMap
			className="card shadow-sm"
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
	);
};

export default MailBallotRejectedChoropleth;
