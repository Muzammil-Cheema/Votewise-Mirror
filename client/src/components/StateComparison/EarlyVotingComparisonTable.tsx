import type { EarlyVotingStateComparison } from "../../api/votewise/openAPIDefinition.schemas";
import states from "../../data/states.json";
import { formatNumber, formatPercent } from "../../utils";
import Card from "../Card";
import Table from "../Table";

interface EarlyVotingComparisonTableProps {
	className?: string;
	earlyVotingData?: EarlyVotingStateComparison[];
	isLoading: boolean;
	error: unknown;
}

const EarlyVotingComparisonTable = ({
	className = "",
	earlyVotingData = [],
	isLoading,
	error,
}: EarlyVotingComparisonTableProps) => (
	<Card
		className={className}
		feature={
			<>
				{isLoading && <div>Loading...</div>}
				{!!error && <div>Error loading data.</div>}
				{earlyVotingData && earlyVotingData.length === 0 && (
					<div>No data available.</div>
				)}
				{earlyVotingData && earlyVotingData.length > 0 && (
					<Table
						fields={[
							"stateAbbr",
							"earlyVotingTotal",
							"earlyVotingRate",
							"inPersonEarlyVoters",
							"mailInVoters",
						]}
						headers={{
							stateAbbr: "State",
							earlyVotingTotal: "Early Voting Total",
							earlyVotingRate: "Early Voting Rate",
							inPersonEarlyVoters: "In-Person Early Voters",
							mailInVoters: "Mail-In Voters",
						}}
						data={earlyVotingData}
						rowKey={"stateAbbr"}
						pageSize={2}
						renderers={{
							stateAbbr: (value: unknown) =>
								states.names[value as keyof typeof states.names],
							earlyVotingRate: formatPercent,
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
				state (
				{
					states.names[
						states.votingAnalysisRepublican as keyof typeof states.names
					]
				}
				) and a Democrat dominated state (
				{
					states.names[
						states.votingAnalysisDemocrat as keyof typeof states.names
					]
				}
				).
			</>
		}
	/>
);

/* EAVS Columns
F1a: total votes counted
F1d: mail-in voting (will count as early)
F1f: In-person early voting 
*/
export default EarlyVotingComparisonTable;
