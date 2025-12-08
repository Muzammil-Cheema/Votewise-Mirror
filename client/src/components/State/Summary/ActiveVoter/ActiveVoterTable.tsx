import { useGetActiveVotersByYear } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { formatNumber } from "@utils";
import { useMemo } from "react";

interface ActiveVoterTableProps {
	className?: string;
	state: string;
}

type ActiveVoterData = {
	jurisdictionName: string | null;
	totalRegisteredVoters: number | null;
	totalActiveVoters: number | null;
	totalInactiveVoters: number | null;
	other: number | null;
	fipsCode: string;
};

// Use case: GUI-7. Display 2024 EAVS active voters (required)
export const ActiveVoterTable = ({
	className = "",
	state,
}: ActiveVoterTableProps) => {
	const { data, isLoading, error } = useGetActiveVotersByYear(state, 2024);

	const columns = useMemo<ColumnDef<ActiveVoterData>[]>(
		() => [
			{
				accessorKey: "jurisdictionName",
				header: "Jurisdiction",
			},
			{
				accessorKey: "totalRegisteredVoters",
				header: "Total Registered Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "totalActiveVoters",
				header: "Total Active Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
			{
				accessorKey: "totalInactiveVoters",
				header: "Total Inactive Voters",
				cell: (info) => formatNumber(info.getValue()),
			},
		],
		[],
	);

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<DataTable
					className="h-full"
					data={(data ?? []) as ActiveVoterData[]}
					columns={columns}
				/>
			</DataGuard>
		</Card>
	);
};
