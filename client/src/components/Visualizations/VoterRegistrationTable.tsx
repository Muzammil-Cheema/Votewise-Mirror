import Card from "../Card";
import Table from "../Table";

const fakeData = [
	{
		id: "A",
		unit: "County A",
		total: 12345,
		dem: 6000,
		rep: 5000,
		unaff: 1345,
		regRate: 0.61,
	},
	{
		id: "B",
		unit: "County B",
		total: 9876,
		dem: 4000,
		rep: 5100,
		unaff: 776,
		regRate: 0.45,
	},
	{
		id: "C",
		unit: "County C",
		total: 8000,
		dem: 3000,
		rep: 4000,
		unaff: 1000,
		regRate: 0.52,
	},
	{
		id: "D",
		unit: "County D",
		total: 5600,
		dem: 2200,
		rep: 2800,
		unaff: 600,
		regRate: 0.73,
	},
	{
		id: "E",
		unit: "County E",
		total: 4200,
		dem: 1100,
		rep: 2700,
		unaff: 400,
		regRate: 0.86,
	},
	{
		id: "F",
		unit: "County F",
		total: 15000,
		dem: 7200,
		rep: 6800,
		unaff: 1000,
		regRate: 0.28,
	},
];

const VoterRegistrationTable = () => {
	return (
		<Card
			feature={
				<Table
					data={fakeData}
					headers={{
						unit: "Unit",
						total: "Total",
						dem: "Dem",
						rep: "Rep",
						unaff: "Unaff.",
					}}
					fields={["unit", "total", "dem", "rep", "unaff"]}
					rowKey={"id"}
					renderers={{
						dem: (value) => (
							<span className="text-blue-400">{value as number}</span>
						),
						rep: (value) => (
							<span className="text-red-400">{value as number}</span>
						),
					}}
				/>
			}
		/>
	);
};

export default VoterRegistrationTable;
