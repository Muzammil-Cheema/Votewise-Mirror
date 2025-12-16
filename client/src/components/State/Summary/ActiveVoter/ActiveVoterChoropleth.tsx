import { useGetActiveVotersByYear } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import states from "../../../../data/states.json";

interface ActiveVoterChoroplethProps {
	className?: string;
	state: string;
	color?: BrewerPaletteName;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
export const ActiveVoterChoropleth = ({
	className = "",
	state,
	color = "YlGnBu",
}: ActiveVoterChoroplethProps) => {
	const { data, error, isLoading } = useGetActiveVotersByYear(state, 2024);

	const countyChoroplethData = data?.reduce<Record<string, number>>(
		(acc, region) => {
			if (region.fipsCode)
				acc[region.fipsCode.substring(0, 5)] =
					region.totalRegisteredVoters === 0
						? 0
						: (region.totalActiveVoters ?? 0) /
							(region.totalRegisteredVoters ?? 0);
			return acc;
		},
		{},
	);

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		min: 0.8,
		max: 1,
		label: (num) => `${Math.round(num * 100)}%`,
	});

	const isDetailedState = states.detailed.includes(state);
	console.log(isDetailedState);

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<InteractiveMap
					county={null}
					state={state}
					countyChoroplethData={countyChoroplethData}
					countyChoroplethColorScale={choroplethScale.apply}
					legend={isDetailedState ? choroplethScale.legend : undefined}
				/>
			</DataGuard>
		</Card>
	);
};
