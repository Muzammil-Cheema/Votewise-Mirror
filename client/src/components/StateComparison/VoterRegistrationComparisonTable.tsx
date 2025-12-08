import type { VoterRegistrationStateComparison } from "@api/votewise/openAPIDefinition.schemas.ts";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard.tsx";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { formatNumber, formatPercent } from "@utils";
import { useMemo } from "react";
import states from "../../data/states.json";

interface VoterRegistrationComparisonTableProps {
	className?: string;
	voterRegistration?: VoterRegistrationStateComparison[];
	isLoading: boolean;
	error: unknown;
}

export const VoterRegistrationComparisonTable = ({
	className = "",
	voterRegistration = [],
	isLoading,
	error,
}: VoterRegistrationComparisonTableProps) => {
	const columns = useMemo<ColumnDef<VoterRegistrationStateComparison>[]>(
		() => [
			{
				accessorKey: "stateAbbr",
				header: "State",
				cell: (info) =>
					states.names[info.getValue() as keyof typeof states.names],
			},
			{
				accessorKey: "eligibleVoters",
				header: "Voting Age Population",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "registeredVoters",
				header: "Total Registered Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "registrationRate",
				header: "Voter Registration Rate",
				cell: (info) => formatPercent(info.getValue()),
			},
			{
				accessorKey: "voterTurnout",
				header: "Voter Turnout",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "voterTurnoutRate",
				header: "Voter Turnout Rate",
				cell: (info) => formatPercent(info.getValue()),
			},
		],
		[],
	);

	return (
		<Card
			className={className}
			title="Voter Registration Comparison"
			description={
				<>
					A comparison of voter registration statistics between a Republican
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
					). We use voter age population (VAP) numbers from the{" "}
					<a
						className="link"
						href="https://election.lab.ufl.edu/2024-general-election-turnout/"
					>
						UF Election Project
					</a>
					.
				</>
			}
		>
			<DataGuard
				isLoading={isLoading}
				error={error}
				dataLength={voterRegistration.length}
			>
				<DataTable
					data={voterRegistration}
					columns={columns}
					pagination={false}
				/>
			</DataGuard>
		</Card>
	);
};

/* EAVS Columns
F1a: Total votes cast
A1a: Total registered voters

UF election project
VEP:
*/
