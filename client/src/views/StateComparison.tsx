import DropBoxBubbleChart from "../components/Visualizations/DropBoxBubbleChart";
import EarlyVotingComparisonTable from "../components/Visualizations/EarlyVotingComparisonTable";
import VoterRegistrationComparisonTable from "../components/Visualizations/VoterRegistrationComparisonTable";

const StateComparisons = () => {
	return (
		<div className="p-4 flex gap-4 flex-col h-full overflow-auto">
			<div className="flex gap-4">
				<VoterRegistrationComparisonTable />
				<EarlyVotingComparisonTable />
			</div>
			
			<DropBoxBubbleChart />
		</div>
	);
};

export default StateComparisons;
