import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import { useGetProvisionalBallots } from "../../../../api/votewise/state-controller/state-controller";
import { useGeoJSON } from "../../../../contexts/GeoJSONContext";
import Card from "../../../Card";
import DataGuard from "../../../DataGuard";
import InteractiveMap from "../../../InteractiveMap";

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

	// Calculate dynamic min/max from actual data
	const dataValues = Object.values(countyChoroplethData ?? {}).filter(
		(val) => val > 0,
	);
	const minValue = 0;
	const maxValue = dataValues.length > 0 ? Math.max(...dataValues) : 50;
	const roundToNearest = 50;

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: buckets,
		min: minValue,
		max: Math.ceil(maxValue / roundToNearest) * roundToNearest,
		showAboveMax: true,
	});

	return (
		<Card
			className={className}
			feature={
				<DataGuard
					isLoading={isLoading}
					error={error}
					dataLength={data?.length}
				>
					<InteractiveMap
						county={null}
						state={state}
						countyChoroplethData={countyChoroplethData}
						countyChoroplethColorScale={choroplethScale.apply}
						legend={choroplethScale.legend}
					/>
				</DataGuard>
			}
		/>
	);
};

export default ProvisionalBallotChoropleth;
