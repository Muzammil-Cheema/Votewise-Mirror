import { useGeoJSON } from "../../contexts/GeoJSONContext";
import { type BrewerPaletteName, fadeColor } from "../../utils";
import InteractiveMap from "../MapExplorer/InteractiveMap";

interface PollbookDeletionChoroplethProps {
	className?: string;
	selectedState: string;
	buckets?: number;
	color?: BrewerPaletteName;
}

// Use case: GUI-8. Display 2024 EAVS pollbook deletions (preferred)
const PollbookDeletionChoropleth = ({
	className = "",
	selectedState,
	buckets = 6,
	color = "YlGnBu",
}: PollbookDeletionChoroplethProps) => {
	const { getCountiesInState } = useGeoJSON();
	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		acc[county.properties?.GEO_ID ?? ""] = Math.random();
		return acc;
	}, {});

	const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));

	return (
		<div className={`card shadow-sm bg-base-200 ${className}`}>
			<InteractiveMap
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
		</div>
	);
};

export default PollbookDeletionChoropleth;
