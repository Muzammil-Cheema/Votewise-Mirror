import { useGetProvisionalBallots } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import states from "../../../../data/states.json";

interface ProvisionalBallotChoroplethProps {
	className?: string;
	state: string;
	buckets?: number;
	color?: BrewerPaletteName;
}

// Use case: GUI-5. Provisional ballot choropleth map (required)
export const ProvisionalBallotChoropleth = ({
	className = "",
	state,
	buckets = 6,
	color = "YlGnBu",
}: ProvisionalBallotChoroplethProps) => {
	const { data, error, isLoading } = useGetProvisionalBallots(state);

	const countyChoroplethData = data?.reduce<Record<string, number>>(
		(acc, item) => {
			if (item.fipsCode)
				acc[item.fipsCode.substring(0, 5)] = item.totalCast ?? 0;
			return acc;
		},
		{},
	);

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

	const isDetailedState = states.detailed.includes(state);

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
