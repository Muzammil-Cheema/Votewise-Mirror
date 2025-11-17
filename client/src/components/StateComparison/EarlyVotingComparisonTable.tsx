import type { EarlyVotingStateComparison } from "../../api/votewise/openAPIDefinition.schemas";
import states from "../../data/states.json";
import { capitalizeWords, formatNumber, formatPercent } from "../../utils";
import Card from "../Card";
import Table from "../Table";

// Compare our two chosen Democratic v. Republican states' early voting stats
// interface EarlyVotingComparisonTableItem {
// 	id: number;
// 	state: string;
// 	totalEarly: number;
// 	totalEarlyRate: number;
// 	inPersonEarly: number;
// 	mailEarly: number;
// }

// const fakeData: EarlyVotingComparisonTableItem[] = Object.keys(
// 	statesMetadata.states,
// )
// 	.filter(
// 		(state) =>
// 			state === statesMetadata.votingAnalysisDemocrat ||
// 			state === statesMetadata.votingAnalysisRepublican,
// 	)
// 	.map((state, i) => {
// 		const totalVotes = Math.floor(5000 + Math.random() * 50000);
// 		const totalEarly = Math.floor(totalVotes * randomFloat(0.2, 0.5));
// 		const inPersonEarly = Math.floor(totalEarly * randomFloat(0.3, 0.9));
// 		const mailEarly = totalEarly - inPersonEarly;
// 		const totalEarlyRate = (totalEarly / totalVotes) * 100;

// 		return {
// 			id: i,
// 			state,
// 			totalEarly,
// 			totalEarlyRate,
// 			inPersonEarly,
// 			mailEarly
// 		};
// 	});

const democrat = states.votingAnalysisDemocrat;
const republican = states.votingAnalysisRepublican;
interface EarlyVotingComparisonTableProps {
	className?: string;
	earlyVotingData?: EarlyVotingStateComparison[];
	isLoading: boolean;
	error: unknown;
}

const EarlyVotingComparisonTable = ({
	className = "",
	earlyVotingData,
	isLoading,
	error,
}: EarlyVotingComparisonTableProps) => {
	const filteredData = (earlyVotingData ?? []).filter(
		(state) =>
			state.stateAbbr?.toUpperCase() === republican ||
			state.stateAbbr?.toUpperCase() === democrat,
	);
	console.log(earlyVotingData);

	return (
		<Card
			className={className}
			feature={
				<>
					{isLoading && <div>Loading...</div>}
					{!!error && <div>Error loading data.</div>}
					{filteredData && filteredData.length === 0 && (
						<div>No data available.</div>
					)}
					{filteredData && filteredData.length > 0 && (
						<Table
							fields={[
								"stateFull",
								"earlyVotingTotal",
								"earlyVotingRate",
								"inPersonEarlyVoters",
								"mailInVoters",
							]}
							headers={{
								stateFull: "State",
								earlyVotingTotal: "Early Voting Total",
								earlyVotingRate: "Early Voting Rate",
								inPersonEarlyVoters: "In-Person Early Voters",
								mailInVoters: "Mail-In Voters",
							}}
							data={filteredData}
							rowKey={"stateAbbr"}
							pageSize={2}
							renderers={{
								earlyVotingRate: formatPercent,
								stateFull: capitalizeWords,
								earlyVotingTotal: formatNumber,
								inPersonEarlyVoters: formatNumber,
								mailInVoters: formatNumber,
							}}
						/>
					)}
				</>
			}
			title="Early Voting Comparison"
			description={
				<>
					A comparison of early voting statistics between a Republican dominated
					state ({states.names[states.votingAnalysisRepublican as keyof typeof states.names]}) and a Democrat dominated
					state ({states.names[states.votingAnalysisDemocrat as keyof typeof states.names]}).
				</>
			}
		/>
	);
};

/* EAVS Columns
F1a: total votes counted
F1d: mail-in voting (will count as early)
F1f: In-person early voting 
*/
export default EarlyVotingComparisonTable;
