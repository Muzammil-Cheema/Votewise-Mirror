import DropBoxBubbleChart from "../components/StateComparison/DropBoxBubbleChart";
import EarlyVotingComparisonTable from "../components/StateComparison/EarlyVotingComparisonTable";
import VoterRegistrationComparisonTable from "../components/StateComparison/VoterRegistrationComparisonTable";

const StateComparisons = () => {
	return (
		<div className="p-4 flex gap-4 flex-col h-full overflow-auto">
			<div className="flex gap-4">
				<VoterRegistrationComparisonTable />
				<EarlyVotingComparisonTable />
			</div>
			<DropBoxBubbleChart className="flex-1" />
		</div>
	);
};

export default StateComparisons;
