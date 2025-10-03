import { Link } from "react-router";
import Table from "./Table";

interface VotingEquipmentStateTableItem {
	id: number;
	state: string;
	DREWithoutVVPAT: number;
	DREWithVVPAT: number;
	ballotMarkingDevice: number;
	scanner: number;
}

const states = [
	"Alabama",
	"Arizona",
	"Arkansas",
	"California",
	"Colorado",
	"Connecticut",
	"Delaware",
	"Florida",
	"Georgia",
	"Idaho",
	"Illinois",
	"Indiana",
	"Iowa",
	"Kansas",
	"Kentucky",
	"Louisiana",
	"Maine",
	"Maryland",
	"Massachusetts",
	"Michigan",
	"Minnesota",
	"Mississippi",
	"Missouri",
	"Montana",
	"Nebraska",
	"Nevada",
	"New Hampshire",
	"New Jersey",
	"New Mexico",
	"New York",
	"North Carolina",
	"North Dakota",
	"Ohio",
	"Oklahoma",
	"Oregon",
	"Pennsylvania",
	"Rhode Island",
	"South Carolina",
	"South Dakota",
	"Tennessee",
	"Texas",
	"Utah",
	"Vermont",
	"Virginia",
	"Washington",
	"West Virginia",
	"Wisconsin",
	"Wyoming",
];

const fakeData: VotingEquipmentStateTableItem[] = states.map((state, i) => ({
	id: i,
	state,
	DREWithoutVVPAT: Math.floor(Math.random() * 100),
	DREWithVVPAT: Math.floor(Math.random() * 100),
	ballotMarkingDevice: Math.floor(Math.random() * 100),
	scanner: Math.floor(Math.random() * 100),
}));

const VotingEquipmentStateTable = () => {
	return (
		<div className="card bg-base-200 shadow-sm h-full overflow-auto">
			<Table
				data={fakeData}
				pagination={true}
				pageSize={15}
				fields={[
					"state",
					"DREWithoutVVPAT",
					"DREWithVVPAT",
					"ballotMarkingDevice",
					"scanner",
				]}
				rowKey={"id"}
				headers={{
					state: "State",
					DREWithoutVVPAT: "DRE w/o VVPAT",
					DREWithVVPAT: "DRE w/ VVPAT",
					ballotMarkingDevice: "Ballot Marking Device",
					scanner: "Scanner",
				}}
				renderers={{
					state: (value: unknown) => (
						<Link
							className="link link-hover link-primary"
							to={`/state/${encodeURIComponent(value as string)}?tab=Models`}
						>
							{value as string}
						</Link>
					),
				}}
			/>
		</div>
	);
};

export default VotingEquipmentStateTable;
