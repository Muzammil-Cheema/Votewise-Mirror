import type { EarlyVotingStateComparison } from "@api/votewise/openAPIDefinition.schemas";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { formatNumber, formatPercent } from "@utils";
import { useMemo } from "react";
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
}: EarlyVotingComparisonTableProps) => {
	const columns = useMemo<ColumnDef<EarlyVotingStateComparison>[]>(
		() => [
			{
				accessorKey: "stateAbbr",
				header: "State",
				cell: (info) =>
					states.names[info.getValue() as keyof typeof states.names],
			},
			{
				accessorKey: "earlyVotingTotal",
				header: "Early Voting Total",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "earlyVotingRate",
				header: "Early Voting Rate",
				cell: (info) => formatPercent(info.getValue()),
			},
			{
				accessorKey: "inPersonEarlyVoters",
				header: "In-Person Early Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "mailInVoters",
				header: "Mail-In Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
		],
		[],
	);

	return (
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
				<DataTable
					data={earlyVotingData}
					columns={columns}
					pagination={false}
				/>
			</DataGuard>
		</Card>
	);
};

/* EAVS Columns
F1a: total votes counted
F1d: mail-in voting (will count as early)
F1f: In-person early voting
*/
