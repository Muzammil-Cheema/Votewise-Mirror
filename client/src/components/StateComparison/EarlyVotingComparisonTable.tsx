import type { EarlyVotingStateComparison } from "@api/votewise/openAPIDefinition.schemas";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { Table } from "@components/Table";
import { formatNumber, formatPercent } from "@utils";
import states from "../../data/states.json";

interface EarlyVotingComparisonTableProps {
	className?: string;
	earlyVotingData?: EarlyVotingStateComparison[];
	isLoading: boolean;
	error: unknown;
}

export const EarlyVotingComparisonTable = ({
	className = "",
	earlyVotingData = [],
	isLoading,
	error,
}: EarlyVotingComparisonTableProps) => (
	<Card
		className={className}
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
	>
		<DataGuard
			isLoading={isLoading}
			error={error}
			dataLength={earlyVotingData.length}
		>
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
		</DataGuard>
	</Card>
);

/* EAVS Columns
F1a: total votes counted
F1d: mail-in voting (will count as early)
F1f: In-person early voting
*/
