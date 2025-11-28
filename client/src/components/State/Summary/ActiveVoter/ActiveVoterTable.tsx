import { useGetActiveVotersByYear } from "../../../../api/votewise/state-controller/state-controller";
import Card from "../../../Card";
import DataGuard from "../../../DataGuard";
import Table from "../../../Table";

interface ActiveVoterTableProps {
	className?: string;
	state: string;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterTable = ({ className = "", state }: ActiveVoterTableProps) => {
	const { data, isLoading, error } = useGetActiveVotersByYear(state, 2024);

	return (
		<Card
			className={`overflow-auto ${className}`}
			feature={
				<DataGuard
					isLoading={isLoading}
					error={error}
					dataLength={data?.length}
				>
					<Table
						className="h-full"
						data={data ?? []}
						fields={[
							"jurisdictionName",
							"totalRegisteredVoters",
							"totalActiveVoters",
							"totalInactiveVoters",
							// "other",
						]}
						headers={{
							jurisdictionName: "Jurisdiction",
							totalRegisteredVoters: "Total Registered Voters",
							totalActiveVoters: "Total Active Voters",
							totalInactiveVoters: "Total Inactive Voters",
							other: "Other Voters",
						}}
						rowKey="fipsCode"
						pagination={true}
						pageSize={10}
					/>
				</DataGuard>
			}
		/>
	);
};

export default ActiveVoterTable;
