import { useGetAllActiveVoters } from "../../../api/state-controller/state-controller";
import Table from "../../Table";

interface ActiveVoterTableProps {
	stateAbbr: string;
}

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ActiveVoterTable = ({ stateAbbr }: ActiveVoterTableProps) => {
	const { data, isLoading, error } = useGetAllActiveVoters({
		stateAbbr,
	});

	return (
		<div className="card bg-base-200 shadow-sm overflow-auto">
			<figure className="p-4 h-full">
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
			</figure>
			{/* <div className="card-body">
				<h2 className="card-title">Active Voters by Region</h2>
				<p>
					Active voters by region, providing a regional breakdown. Higher counts
					may reflect larger populations or differing election-day
					circumstances.
				</p>
			</div> */}
		</div>
	);
};

export default ActiveVoterTable;
