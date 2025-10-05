import DropBoxBubbleChart from "../components/Visualizations/DropBoxBubbleChart";
import EarlyVotingComparisonTable from "../components/Visualizations/EarlyVotingComparisonTable";
import VoterRegistrationComparisonTable from "../components/Visualizations/VoterRegistrationComparisonTable";

const StateComparisons = () => {
    return <div>
                <div className="flex min-h-100">
                    <VoterRegistrationComparisonTable />
                    <EarlyVotingComparisonTable />
                </div>
                <DropBoxBubbleChart />
            </div>
}

export default StateComparisons;