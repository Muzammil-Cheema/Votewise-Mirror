import { useGetActiveVotersByYear } from "../../../api/votewise/state-controller/state-controller";
import Card from "../../Card";
import Table from "../../Table";

interface ActiveVoterTableProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterTable = ({
	className = "",
	stateAbbr,
}: ActiveVoterTableProps) => {
	const { data, isLoading, error } = useGetActiveVotersByYear(stateAbbr, 2024);

	return (
		<Card
			className={`overflow-auto ${className}`}
			feature={
				<>
					{isLoading && <div>Loading...</div>}
					{!!error && <div>Error loading data.</div>}
					{data && data.length === 0 && <div>No data available.</div>}
					{data && data.length > 0 && (
						<Table
							className="h-full"
							data={data}
							fields={[
								"jurisdictionName",
								"totalRegisteredVoters",
								"totalActiveVoters",
								"totalInactiveVoters",
								"other",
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
					)}
				</>
			}
		/>
	);
};

export default ActiveVoterTable;
