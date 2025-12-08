import { useGetRegistrationEAVSRegions } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

interface RegistrationPartyBreakdownTableProps {
	className?: string;
	state: string;
}

type PartyBreakdownData = {
	jurisdictionName: string | null;
	totalVoters: number | null;
	demCount: number | null;
	repCount: number | null;
	npaCount: number | null;
	fipsCode: string;
};

// GUI-17. Display voter registration data
export const RegistrationPartyBreakdownTable = ({
	className = "",
	state,
}: RegistrationPartyBreakdownTableProps) => {
	const { data, isLoading, error } = useGetRegistrationEAVSRegions(state);

	const columns = useMemo<ColumnDef<PartyBreakdownData>[]>(
		() => [
			{
				accessorKey: "jurisdictionName",
				header: "Jurisdiction",
			},
			{
				accessorKey: "totalVoters",
				header: "Total Voters",
			},
			{
				accessorKey: "demCount",
				header: "Democrats",
			},
			{
				accessorKey: "repCount",
				header: "Republicans",
			},
			{
				accessorKey: "npaCount",
				header: "No Party Affiliation",
			},
		],
		[],
	);

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<DataTable
					className="h-full"
					data={(data ?? []) as PartyBreakdownData[]}
					columns={columns}
				/>
			</DataGuard>
		</Card>
	);
};
