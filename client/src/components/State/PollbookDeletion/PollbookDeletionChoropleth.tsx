import {
	useGetActiveVotersByYear,
	useGetPollbookDeletions,
} from "../../../api/votewise/state-controller/state-controller";
import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import { type BrewerPaletteName, getChoroplethScale } from "../../../utils";
import Card from "../../Card";
import InteractiveMap from "../../InteractiveMap";

interface PollbookDeletionChoroplethProps {
	className?: string;
	selectedState: string;
	color?: BrewerPaletteName;
	stateAbbr: string;
}

// Use case: GUI-8. Display 2024 EAVS pollbook deletions (preferred)
const PollbookDeletionChoropleth = ({
	className = "",
	selectedState,
	color = "YlGnBu",
	stateAbbr,
}: PollbookDeletionChoroplethProps) => {
	const { data, error, isLoading } = useGetPollbookDeletions(stateAbbr);
	const activeVoters = useGetActiveVotersByYear(stateAbbr, 2024);

	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		const match = data?.find(
			(item) =>
				item.fipsCode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);
		const activeVotersMatch = activeVoters.data?.find(
			(item) =>
				item.fipsCode?.slice(0, 5) === county.properties?.GEO_ID.split("US")[1],
		);

		const totalRemoved = match?.totalRemoved ?? 0;
		const totalVoters = activeVotersMatch?.totalRegisteredVoters ?? 0;
		const percent = totalVoters === 0 ? 0 : totalRemoved / totalVoters;
		acc[county.properties?.GEO_ID ?? ""] = percent;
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

export default PollbookDeletionChoropleth;
