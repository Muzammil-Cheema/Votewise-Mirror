import type {
	GeneralStateComparisonDTO,
	GeneralStateComparisonDTOFelonyVotingRights,
} from "@api/votewise/openAPIDefinition.schemas";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { formatNumber, formatPercent } from "@utils";
import { useMemo } from "react";
import states from "../../data/states.json";

interface GeneralStateComparisonTableProps {
	className?: string;
	generalStateComparisonData?: GeneralStateComparisonDTO[];
	isLoading: boolean;
	error: unknown;
}

export const GeneralStateComparisonTable = ({
	className = "",
	generalStateComparisonData = [],
	isLoading,
	error,
}: GeneralStateComparisonTableProps) => {
	const felonyVotingRightsLabels: Record<
		GeneralStateComparisonDTOFelonyVotingRights,
		string
	> = {
		NO_RESTRICTIONS: "No Restrictions",
		PRISON_ONLY: "Restricted During Prison Only",
		PRISON_PAROLE_PROBATION: "Restricted During Prison, Parole, & Probation",
		POST_SENTENCE: "Restricted After Sentence",
	};

	const columns = useMemo<ColumnDef<GeneralStateComparisonDTO>[]>(
		() => [
			{
				accessorKey: "stateAbbr",
				header: "State",
				cell: (info) =>
					states.names[info.getValue() as keyof typeof states.names],
			},
			{
				accessorKey: "felonyVotingRights",
				header: "State Voting Restrictions",
				cell: (info) => {
					const value = info.getValue() as
						| GeneralStateComparisonDTOFelonyVotingRights
						| undefined;
					return value ? felonyVotingRightsLabels[value] : "No Data";
				},
			},
			{
				accessorKey: "totalDisenfranchisedVoters",
				header: "Total Disenfranchised Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "dropBoxRate",
				header: "Drop Box Usage",
				cell: (info) => formatPercent(info.getValue()),
			},
			{
				accessorKey: "mailVoterRate",
				header: "Mail-In Voting Percentage",
				cell: (info) => formatPercent(info.getValue()),
			},
		],
		[],
	);

	return (
		<Card
			className={className}
			title="State Comparison Overview"
			description={
				<>
					A comparison of various voting statistics between a Republican
					dominated state (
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
				dataLength={generalStateComparisonData.length}
			>
				<DataTable
					data={generalStateComparisonData}
					columns={columns}
					pagination={false}
				/>
			</DataGuard>
		</Card>
	);
};
