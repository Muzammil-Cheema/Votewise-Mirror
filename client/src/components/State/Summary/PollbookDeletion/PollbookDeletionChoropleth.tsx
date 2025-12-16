import {
	useGetActiveVotersByYear,
	useGetPollbookDeletions,
} from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { type BrewerPaletteName, getChoroplethScale } from "@utils/Choropleth";
import states from "../../../../data/states.json";

interface PollbookDeletionChoroplethProps {
	className?: string;
	color?: BrewerPaletteName;
	state: string;
}

// Use case: GUI-8. Display 2024 EAVS pollbook deletions (preferred)
export const PollbookDeletionChoropleth = ({
	className = "",
	color = "YlGnBu",
	state,
}: PollbookDeletionChoroplethProps) => {
	const { data, error, isLoading } = useGetPollbookDeletions(state);
	const activeVoters = useGetActiveVotersByYear(state, 2024);

	const countyChoroplethData = data?.reduce<Record<string, number>>(
		(acc, item) => {
			const fipsCode = item.fipsCode?.substring(0, 5);
			const activeVotersMatch = activeVoters.data?.find(
				(item) => item.fipsCode?.slice(0, 5) === fipsCode,
			);

			const totalRemoved = item.totalRemoved ?? 0;
			const totalVoters = activeVotersMatch?.totalRegisteredVoters ?? 0;
			if (item.fipsCode)
				acc[item.fipsCode.substring(0, 5)] =
					totalVoters === 0 ? 0 : totalRemoved / totalVoters;
			return acc;
		},
		{},
	);

	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		max: 0.2,
		showAboveMax: true,
		label: (num) => `${Math.round(num * 100)}%`,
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
