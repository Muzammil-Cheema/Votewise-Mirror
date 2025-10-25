import { useGetProvisionalBallots } from "../../../api/state-controller/state-controller";
import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import { type BrewerPaletteName, getChoroplethScale } from "../../../utils";
import Card from "../../Card";
import InteractiveMap from "../../InteractiveMap";

interface ProvisionalBallotChoroplethProps {
	className?: string;
	selectedState: string;
	stateAbbr: string;
	buckets?: number;
	color?: BrewerPaletteName;
}

// Use case: GUI-5. Provisional ballot choropleth map (required)
const ProvisionalBallotChoropleth = ({
	className = "",
	selectedState,
	stateAbbr,
	buckets = 6,
	color = "YlGnBu",
}: ProvisionalBallotChoroplethProps) => {
	const { data, error, isLoading } = useGetProvisionalBallots({
		stateAbbr: stateAbbr,
	});

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		const match = data?.find(
			(item) =>
				item.fipsCode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);
		acc[county.properties?.GEO_ID ?? ""] = match?.totalCast ?? 0;
		return acc;
	}, {});

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: buckets,
		min: 0,
		max: 50,
		showAboveMax: true,
		minAdditive: 1,
	});

	return (
		<Card
			className={className}
			feature={
				<>
					{isLoading && <div className="m-auto">Loading...</div>}
					{!!error && <div className="m-auto">Error loading data.</div>}
					{data && data.length === 0 && <div>No data available.</div>}
					{data && data.length > 0 && (
						<InteractiveMap
							selectedCounty={null}
							selectedState={selectedState}
							countyChoroplethData={countyChoroplethData}
							countyChoroplethColorScale={choroplethScale.apply}
						>
							<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-445 flex flex-col gap-2">
								{choroplethScale.buckets.map((bucket) => (
									<div key={bucket.color} className="flex gap-2 items-center">
										<div
											className="w-4 h-4 border-2"
											style={{ backgroundColor: bucket.color }}
										></div>
										<div>{bucket.label}</div>
									</div>
								))}
							</div>
						</InteractiveMap>
					)}
				</>
			}
		/>
	);
};

export default ProvisionalBallotChoropleth;
