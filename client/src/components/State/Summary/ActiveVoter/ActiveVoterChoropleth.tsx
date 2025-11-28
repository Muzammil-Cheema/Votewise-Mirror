import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import { useGetActiveVotersByYear } from "../../../../api/votewise/state-controller/state-controller";
import { useGeoJSON } from "../../../../contexts/GeoJSONContext";
import Card from "../../../Card";
import DataGuard from "../../../DataGuard";
import InteractiveMap from "../../../InteractiveMap";

interface ActiveVoterChoroplethProps {
	className?: string;
	state: string;
	color?: BrewerPaletteName;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterChoropleth = ({
	className = "",
	state,
	color = "YlGnBu",
}: ActiveVoterChoroplethProps) => {
	const { data, error, isLoading } = useGetActiveVotersByYear(state, 2024);

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(state)?.features.reduce<
		Record<string, number>
	>((acc, county) => {
		const match = data?.find(
			(item) =>
				item.fipsCode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);

		const totalActiveVoters = match?.totalActiveVoters ?? 0;
		const totalRegisteredVoters = match?.totalRegisteredVoters ?? 0;
		acc[county.properties?.GEO_ID ?? ""] =
			totalRegisteredVoters === 0
				? 0
				: totalActiveVoters / totalRegisteredVoters;
		return acc;
	}, {});

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		min: 0.8,
		max: 1,
		label: (num) => `${Math.round(num * 100)}%`,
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

export default ActiveVoterChoropleth;
