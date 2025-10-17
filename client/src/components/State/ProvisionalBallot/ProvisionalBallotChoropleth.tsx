import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import { type BrewerPaletteName, fadeColor } from "../../../utils";
import Card from "../../Card";
import InteractiveMap from "../../MapExplorer/InteractiveMap";

interface ProvisionalBallotChoroplethProps {
	className?: string;
	selectedState: string;
	buckets?: number;
	color?: BrewerPaletteName;
}

// Use case: GUI-5. Provisional ballot choropleth map (required)
const ProvisionalBallotChoropleth = ({
	className = "",
	selectedState,
	buckets = 6,
	color = "YlGnBu",
}: ProvisionalBallotChoroplethProps) => {
	const { getCountiesInState } = useGeoJSON();
	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		acc[county.properties?.GEO_ID ?? ""] = Math.random();
		return acc;
	}, {});

	const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));

	return (
		<Card
			className={className}
			feature={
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
			}
		/>
	);
};

export default ProvisionalBallotChoropleth;
