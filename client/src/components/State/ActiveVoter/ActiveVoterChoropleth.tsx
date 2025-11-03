import { useGetActiveVotersByYear } from "../../../api/votewise/state-controller/state-controller";
import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import { type BrewerPaletteName, getChoroplethScale } from "../../../utils";
import Card from "../../Card";
import InteractiveMap from "../../InteractiveMap";

interface ActiveVoterChoroplethProps {
	className?: string;
	selectedState: string;
	stateAbbr: string;
	color?: BrewerPaletteName;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterChoropleth = ({
	className = "",
	selectedState,
	stateAbbr,
	color = "YlGnBu",
}: ActiveVoterChoroplethProps) => {
	const { data, error, isLoading } = useGetActiveVotersByYear(stateAbbr, 2024);

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		const match = data?.find(
			(item) =>
				item.fipsCode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);

		const totalInactiveVoters = match?.totalInactiveVoters ?? 0;
		const totalRegisteredVoters = match?.totalRegisteredVoters ?? 0;
		acc[county.properties?.GEO_ID ?? ""] =
			totalRegisteredVoters === 0
				? 0
				: totalInactiveVoters / totalRegisteredVoters;
		return acc;
	}, {});

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		max: 0.2,
		showAboveMax: true,
		label: (num) => `${Math.round(num * 100)}%`,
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
							legend={choroplethScale.legend}
						/>
					)}
				</>
			}
		/>
	);
};

export default ActiveVoterChoropleth;
