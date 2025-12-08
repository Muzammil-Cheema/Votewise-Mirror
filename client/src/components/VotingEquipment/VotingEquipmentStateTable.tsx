import { Card } from "@components/Card";
import { DataTable } from "@components/DataTable";
import { Link } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";
import states from "../../data/states.json";

interface VotingEquipmentStateTableItem {
	id: number;
	state: string;
	DREWithoutVVPAT: number;
	DREWithVVPAT: number;
	ballotMarkingDevice: number;
	scanner: number;
}

const fakeData: VotingEquipmentStateTableItem[] = Object.keys(states.names).map(
	(state, i) => ({
		id: i,
		state,
		DREWithoutVVPAT: Math.floor(Math.random() * 100),
		DREWithVVPAT: Math.floor(Math.random() * 100),
		ballotMarkingDevice: Math.floor(Math.random() * 100),
		scanner: Math.floor(Math.random() * 100),
	}),
);

interface VotingEquipmentStateTableProps {
	className?: string;
}

export const VotingEquipmentStateTable = ({
	className = "",
}: VotingEquipmentStateTableProps) => {
	const columns = useMemo<ColumnDef<VotingEquipmentStateTableItem>[]>(
		() => [
			{
				accessorKey: "state",
				header: "State",
				cell: (info) => (
					<Link
						className="link link-hover link-primary"
						to="/state/$name"
						params={{ name: info.getValue() as string }}
						search={{ tab: "Models" }}
					>
						{info.getValue() as string}
					</Link>
				),
			},
			{
				accessorKey: "DREWithoutVVPAT",
				header: "DRE w/o VVPAT",
			},
			{
				accessorKey: "DREWithVVPAT",
				header: "DRE w/ VVPAT",
			},
			{
				accessorKey: "ballotMarkingDevice",
				header: "Ballot Marking Device",
			},
			{
				accessorKey: "scanner",
				header: "Scanner",
			},
		],
		[],
	);

	return (
		<Card className={className}>
			<DataTable data={fakeData} columns={columns} />
		</Card>
	);
};
