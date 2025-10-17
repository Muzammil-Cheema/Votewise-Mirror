import { Link } from "react-router";
import statesMetadata from "../../data/statesMetadata.json";
import Table from "../Table";
import Card from "../Card";

interface VotingEquipmentStateTableItem {
	id: number;
	state: string;
	DREWithoutVVPAT: number;
	DREWithVVPAT: number;
	ballotMarkingDevice: number;
	scanner: number;
}

const fakeData: VotingEquipmentStateTableItem[] = Object.keys(
	statesMetadata.states,
).map((state, i) => ({
	id: i,
	state,
	DREWithoutVVPAT: Math.floor(Math.random() * 100),
	DREWithVVPAT: Math.floor(Math.random() * 100),
	ballotMarkingDevice: Math.floor(Math.random() * 100),
	scanner: Math.floor(Math.random() * 100),
}));

interface VotingEquipmentStateTableProps {
	className?: string;
}

const VotingEquipmentStateTable = ({
	className = "",
}: VotingEquipmentStateTableProps) => {
	return (
		<Card
			className={className}
			feature={
				<Table
					data={fakeData}
					pagination={true}
					pageSize={16}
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
			}
		/>
	);
};

export default VotingEquipmentStateTable;
