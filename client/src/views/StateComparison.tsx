import { useGetComparisons } from "@api/votewise/comparison-controller/comparison-controller";
import { DropBoxBubbleChart } from "@components/StateComparison/DropBoxBubbleChart";
import { EarlyVotingComparisonTable } from "@components/StateComparison/EarlyVotingComparisonTable";
import { GeneralStateComparisonTable } from "@components/StateComparison/GeneralStateComparisonTable";
import { VoterRegistrationComparisonTable } from "@components/StateComparison/VoterRegistrationComparisonTable";
import states from "../data/states.json";

// Use case: GUI-15. Compare Republican and Democratic states (required)
export const StateComparison = () => {
	const { data, isLoading, error } = useGetComparisons({
		state1: states.votingAnalysisRepublican,
		state2: states.votingAnalysisDemocrat,
		state3: states.DropBoxFallback,
	});

	return (
		<div className="p-4 flex gap-4 flex-col h-full">
			<div>
				<GeneralStateComparisonTable
					generalStateComparisonData={data?.generalComparison}
					isLoading={isLoading}
					error={error}
				/>
			</div>
			<div className="flex gap-4">
				<VoterRegistrationComparisonTable
					voterRegistration={data?.voterRegistration}
					isLoading={isLoading}
					error={error}
				/>
				<EarlyVotingComparisonTable
					earlyVotingData={data?.earlyVotingData}
					isLoading={isLoading}
					error={error}
				/>
			</div>
			<div className="flex gap-4 w-full flex-1">
				<DropBoxBubbleChart
					className="flex-1"
					dropBoxData={data?.dropBoxData}
					isLoading={isLoading}
					error={error}
				/>
				{/* Unsure what use case, This was moved from old voter registration page. Going here for now, can be moved. */}
				{/* <VoterRegistrationComparisonTable isLoading={isLoading} error={error} /> */}
			</div>
		</div>
	);
};
