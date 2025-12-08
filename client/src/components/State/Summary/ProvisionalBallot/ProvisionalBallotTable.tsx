import { useGetProvisionalBallots } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

interface ProvisionalBallotTableProps {
	className?: string;
	state: string;
}

type ProvisionalBallotData = {
	jurisdictionName: string | null;
	totalCast: number | null;
	rejected: number | null;
	voterNotOnList: number | null;
	voterLackedId: number | null;
	electionOfficialChallengedEligibility: number | null;
	anotherPersonChallengedEligibility: number | null;
	voterNotResident: number | null;
	voterRegistrationNotUpdated: number | null;
	voterDidNotSurrenderMailBallot: number | null;
	judgeExtendedVotingHours: number | null;
	voterUsedSdr: number | null;
};

// Use case: GUI-4. Provisional ballot table (required)
export const ProvisionalBallotTable = ({
	className = "",
	state,
}: ProvisionalBallotTableProps) => {
	const { data, isLoading, error } = useGetProvisionalBallots(state);

	const columns = useMemo<ColumnDef<ProvisionalBallotData>[]>(
		() => [
			{
				accessorKey: "jurisdictionName",
				header: "Jurisdiction Name",
			},
			{
				accessorKey: "totalCast",
				header: "Total Cast",
			},
			{
				accessorKey: "rejected",
				header: "Total Rejected",
			},
			{
				accessorKey: "voterNotOnList",
				header: "Voter Not on List",
			},
			{
				accessorKey: "voterLackedId",
				header: "Voter Lacked ID",
			},
			{
				accessorKey: "electionOfficialChallengedEligibility",
				header: "Election Official Challenged Eligibility",
			},
			{
				accessorKey: "anotherPersonChallengedEligibility",
				header: "Another Person Challenged Eligibility",
			},
			{
				accessorKey: "voterNotResident",
				header: "Voter Not Resident",
			},
			{
				accessorKey: "voterRegistrationNotUpdated",
				header: "Voter Registration Not Updated",
			},
			{
				accessorKey: "voterDidNotSurrenderMailBallot",
				header: "Voter Did Not Surrender Mail Ballot",
			},
			{
				accessorKey: "judgeExtendedVotingHours",
				header: "Judge Extended Voting Hours",
			},
			{
				accessorKey: "voterUsedSdr",
				header: "Voter Used SDR",
			},
		],
		[],
	);

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<DataTable
					data={(data ?? []) as ProvisionalBallotData[]}
					columns={columns}
				/>
			</DataGuard>
		</Card>
	);
};
