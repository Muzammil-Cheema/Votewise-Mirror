import { useGetMailBallotsRejected } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import states from "../../../../data/states.json";

interface MailBallotRejectedChoroplethProps {
	buckets?: number;
	color?: BrewerPaletteName;
	className?: string;
	state: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
export const MailBallotRejectedChoropleth = ({
	className = "",
	color = "YlGnBu",
	state,
}: MailBallotRejectedChoroplethProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected(state);

	const countyChoroplethData = data?.reduce<Record<string, number>>(
		(acc, item) => {
			const totalReceived =
				(item.totalCounted ?? 0) + (item.totalRejected ?? 0);
			const totalRejected = item.totalRejected ?? 0;
			if (item.fipsCode)
				acc[item.fipsCode.substring(0, 5)] =
					totalReceived === 0 ? 0 : totalRejected / totalReceived;
			return acc;
		},
		{},
	);

	// Calculate dynamic min/max from actual data
	const dataValues = Object.values(countyChoroplethData ?? {}).filter(
		(val) => val > 0,
	);
	const minValue = 0;
	const maxValue = dataValues.length > 0 ? Math.max(...dataValues) : 0.05;
	const roundToNearest = 0.01; // Round to nearest 1%

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		min: minValue,
		max: Math.ceil(maxValue / roundToNearest) * roundToNearest,
		showAboveMax: true,
		label: (num) => `${(num * 100).toFixed(1)}%`,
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
