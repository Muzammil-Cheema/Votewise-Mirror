import { useGetAllActiveVoters } from "../../../api/state-controller/state-controller";
import { useGeoJSON } from "../../../contexts/GeoJSONContext";
import { type BrewerPaletteName, fadeColor } from "../../../utils";
import Card from "../../Card";
import InteractiveMap from "../../MapExplorer/InteractiveMap";

interface ProvisionalBallotChoroplethProps {
	className?: string;
	selectedState: string;
	stateAbbr: string;
	color?: BrewerPaletteName;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ProvisionalBallotChoropleth = ({
	className = "",
	selectedState,
	stateAbbr,
	color = "YlGnBu",
}: ProvisionalBallotChoroplethProps) => {
	const { data, error, isLoading } = useGetAllActiveVoters({ stateAbbr });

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

	const shades = Array.from({ length: 6 }, (_, i) => i * 0.04);

	const getValueColor = (value: number) => {
		const normalizedValue = value / (shades.at(-1) ?? 1);
		if (Number.isNaN(normalizedValue)) return fadeColor(color, 0);
		return fadeColor(
			color,
			Math.round(normalizedValue * shades.length) / shades.length,
		);
	};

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
							countyChoroplethColorScale={getValueColor}
						>
							<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-[445] flex flex-col gap-2">
								{shades.map((shade, index) => (
									<div key={shade} className="flex gap-2 items-center">
										<div
											className="w-4 h-4 border-2"
											style={{ backgroundColor: getValueColor(shade) }}
										></div>
										<div>
											{index === shades.length - 1
												? `>${Math.round(shade * 100)}%`
												: `${Math.round(shade * 100)}% - ${Math.round(
														shades[index + 1] * 100,
													)}%`}
										</div>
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
