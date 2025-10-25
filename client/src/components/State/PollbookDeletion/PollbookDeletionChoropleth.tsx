import {
	useGetAllActiveVoters,
	useGetPollbookDeletions,
} from "../../../api/state-controller/state-controller";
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
	const { data, error, isLoading } = useGetPollbookDeletions({
		stateAbbr,
	});
	const activeVoters = useGetAllActiveVoters({ stateAbbr });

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

export default PollbookDeletionChoropleth;
