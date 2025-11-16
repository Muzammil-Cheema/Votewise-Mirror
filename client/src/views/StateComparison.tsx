import { useGetAllComparisons } from "../api/votewise/comparison-controller/comparison-controller";
import DropBoxBubbleChart from "../components/StateComparison/DropBoxBubbleChart";
import EarlyVotingComparisonTable from "../components/StateComparison/EarlyVotingComparisonTable";
import VoterRegistrationComparisonTable from "../components/StateComparison/VoterRegistrationComparisonTable";

const StateComparison = () => {
	const { data, isLoading, error } = useGetAllComparisons();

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
