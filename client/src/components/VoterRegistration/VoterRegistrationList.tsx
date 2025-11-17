import Card from "../Card";
import Table from "../Table";

type Party = "D" | "R";
interface VoterRow {
	id: number;
	fullName: string;
	party: Party;
}

const FIRST = [
	"Ava",
	"Liam",
	"Mia",
	"Noah",
	"Olivia",
	"Ethan",
	"Emma",
	"Lucas",
	"Sophia",
	"Aiden",
	"Isabella",
	"Mason",
	"Amelia",
	"Logan",
	"Harper",
	"Elijah",
	"Evelyn",
	"James",
	"Abigail",
	"Benjamin",
];
const LAST = [
	"Smith",
	"Johnson",
	"Williams",
	"Brown",
	"Jones",
	"Garcia",
	"Miller",
	"Davis",
	"Rodriguez",
	"Martinez",
	"Hernandez",
	"Lopez",
	"Gonzalez",
	"Wilson",
	"Anderson",
	"Thomas",
	"Taylor",
	"Moore",
	"Jackson",
	"Martin",
];

const allRows: VoterRow[] = Array.from({ length: 53 }, (_, i) => ({
	id: i,
	fullName: `${FIRST[Math.floor(Math.random() * FIRST.length)]} ${LAST[Math.floor(Math.random() * LAST.length)]}`,
	party: Math.random() < 0.5 ? "D" : "R",
}));

interface VoterRegistrationListProps {
	state: string | null;
	county: string | null;
}

const VoterRegistrationList = ({
	county,
	state,
}: VoterRegistrationListProps) => {
	let feature = null;
	if (state && county) {
		feature = (
			<Table
				data={allRows}
				rowKey="id"
				pagination={true}
				pageSize={5}
				fields={["party", "fullName"]}
				headers={{ party: "Party", fullName: "Full Name" }}
				renderers={{
					party: (v) => (
						<span
							className={
								String(v) === "D"
									? "text-blue-600 font-medium"
									: "text-red-600 font-medium"
							}
						>
							{String(v)}
						</span>
					),
				}}
				style={{ height: "100%" }}
			/>
		);
	}

	return (
		<Card
			feature={feature}
			title={`Voter Registration List${county && state ? ` - ${county}, ${state}` : ""}`}
			description={!feature && "Pick a county to see voters."}
		/>
	);
};

export default VoterRegistrationList;
