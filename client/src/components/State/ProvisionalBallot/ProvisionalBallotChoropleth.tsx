import { useGetProvisionalBallots } from "../../../api/votewise/state-controller/state-controller";
import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import {
	type BrewerPaletteName,
	getChoroplethScale,
} from "../../../utils/index.tsx";
import Card from "../../Card";
import InteractiveMap from "../../InteractiveMap";

interface ProvisionalBallotChoroplethProps {
	className?: string;
	state: string;
	buckets?: number;
	color?: BrewerPaletteName;
}

// Use case: GUI-5. Provisional ballot choropleth map (required)
const ProvisionalBallotChoropleth = ({
	className = "",
	state,
	buckets = 6,
	color = "YlGnBu",
}: ProvisionalBallotChoroplethProps) => {
	const { data, error, isLoading } = useGetProvisionalBallots(state);

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(state)?.features.reduce<
		Record<string, number>
	>((acc, county) => {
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
							county={null}
							state={state}
							countyChoroplethData={countyChoroplethData}
							countyChoroplethColorScale={choroplethScale.apply}
							legend={choroplethScale.legend}
						/>
					)}
				</>
			}
		/>
	);
};

export default ProvisionalBallotChoropleth;
