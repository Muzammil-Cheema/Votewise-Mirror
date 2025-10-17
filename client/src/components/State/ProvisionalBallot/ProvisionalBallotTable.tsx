import Table from "../../Table";

interface ProvisionalBallotTableItem {
	id: number;
	countyName: string;
	E2a: number;
	E2b: number;
	E2c: number;
	E2d: number;
	E2e: number;
	E2f: number;
	E2g: number;
	E2h: number;
	E2i: number;
}
const fakeData: ProvisionalBallotTableItem[] = Array.from(
	{ length: 50 },
	(_, i) => ({
		id: i,
		countyName: `County ${i + 1}`,
		E2a: Math.floor(Math.random() * 200),
		E2b: Math.floor(Math.random() * 100),
		E2c: Math.floor(Math.random() * 50),
		E2d: Math.floor(Math.random() * 30),
		E2e: Math.floor(Math.random() * 20),
		E2f: Math.floor(Math.random() * 10),
		E2g: Math.floor(Math.random() * 5),
		E2h: Math.floor(Math.random() * 3),
		E2i: Math.floor(Math.random() * 2),
	}),
);

// Use case: GUI-4. Provisional ballot table (required)
const ProvisionalBallotTable = () => {
	return (
		<div className="card bg-base-200 shadow-sm overflow-auto">
			<figure className="p-4 h-full">
				<Table
					className="h-full"
					data={fakeData}
					fields={
						Object.keys(fakeData[0]) as (keyof ProvisionalBallotTableItem)[]
					}
					headers={{
						id: "ID",
						countyName: "County Name",
						E2a: "Total Provisional Ballots",
					}}
					rowKey="id"
					pagination={true}
					pageSize={10}
				/>
			</figure>
			{/* <div className="card-body">
				<h2 className="card-title">Provisional Ballots Cast by Region</h2>
				<p>
					Provisional ballots cast by county, providing a regional breakdown.
					Higher counts may reflect larger populations or differing election-day
					circumstances.
				</p>
			</div> */}
		</div>
	);
};

export default ProvisionalBallotTable;
