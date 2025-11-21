import { useGetComparisons } from "../api/votewise/comparison-controller/comparison-controller";
import DropBoxBubbleChart from "../components/StateComparison/DropBoxBubbleChart";
import EarlyVotingComparisonTable from "../components/StateComparison/EarlyVotingComparisonTable";
import VoterRegistrationComparisonTable from "../components/StateComparison/VoterRegistrationComparisonTable";
import states from "../data/states.json";

// Use case: GUI-15. Compare Republican and Democratic states (required)
const StateComparison = () => {
	const { data, isLoading, error } = useGetComparisons({
		state1: states.votingAnalysisRepublican,
		state2: states.votingAnalysisDemocrat,
	});

	return (
		<div className="p-4 flex gap-4 flex-col h-full">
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
			<div className="flex-1 min-h-0">
				<DropBoxBubbleChart
					dropBoxData={data?.dropBoxData}
					isLoading={isLoading}
					error={error}
				/>
			</div>
		</div>
	);
};

export default StateComparison;
