import Table from "../Table";

interface ActiveVoterTableItem {
	id: number;
	regionName: string;
	activeVoters: number;
	inactiveVoters: number;
	totalVoters: number;
}
const fakeData: ActiveVoterTableItem[] = Array.from({ length: 50 }, (_, i) => ({
	id: i,
	regionName: `Region ${i + 1}`,
	activeVoters: Math.floor(Math.random() * 1000),
	inactiveVoters: Math.floor(Math.random() * 500),
	totalVoters: Math.floor(Math.random() * 1500),
}));

// Use case: GUI-7. Display 2024 EAVS active voters (required)
const ProvisionalBallotTable = () => {
	return (
		<div className="card bg-base-200 shadow-sm overflow-auto">
			<figure className="p-4 h-full">
				<Table
					className="h-full"
					data={fakeData}
					fields={Object.keys(fakeData[0]) as (keyof ActiveVoterTableItem)[]}
					headers={{
						id: "ID",
						regionName: "Region Name",
						activeVoters: "Active Voters",
						inactiveVoters: "Inactive Voters",
						totalVoters: "Total Voters",
					}}
					rowKey="id"
					pagination={true}
					pageSize={10}
				/>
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

export default ProvisionalBallotTable;
