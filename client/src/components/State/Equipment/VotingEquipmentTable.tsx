// GUI-6. State voting equipment summary (required)

import { Card } from "@components/Card";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

type CertificationType =
	| "VVSG 2.0 Certified"
	| "VVSG 2.0 Applied"
	| "VVSG 1.1 Certified"
	| "VVSG 1.0 Certified"
	| "Not Certified";

interface VotingEquipmentTableItem {
	id: number;
	make: string;
	model: string;
	qty: number;
	equipmentType: string;
	description: string;
	age: number;
	os: string;
	scanRate: number;
	errorRate: number;
	reliability: boolean;
	certification: CertificationType;
	available: boolean;
}

const fakeData: VotingEquipmentTableItem[] = Array.from(
	{ length: 50 },
	(_, i) => ({
		id: i,
		make: `Make ${i + 1}`,
		model: `Model ${i + 1}`,
		qty: Math.floor(Math.random() * 100),
		equipmentType: [
			"DRE w/o VVPAT",
			"DRE w/ VVPAT",
			"Ballot Marking Device",
			"Scanner",
		][Math.floor(Math.random() * 4)],
		description: `Description for equipment ${i + 1}`,
		age: Math.floor(Math.random() * 10) + 1,
		os: ["Windows", "Linux", "MacOS"][Math.floor(Math.random() * 3)],
		scanRate: Math.floor(Math.random() * 100) + 1,
		errorRate: Math.random(),
		reliability: Math.random() < 0.8,
		certification: [
			"VVSG 2.0 Certified",
			"VVSG 2.0 Applied",
			"VVSG 1.1 Certified",
			"VVSG 1.0 Certified",
			"Not Certified",
		][Math.floor(Math.random() * 5)] as CertificationType,
		available: Math.random() < 0.9,
	}),
);

interface VotingEquipmentTableProps {
	className?: string;
}

export const VotingEquipmentTable = ({
	className = "",
}: VotingEquipmentTableProps) => {
	const columns = useMemo<ColumnDef<VotingEquipmentTableItem>[]>(
		() => [
			{
				accessorKey: "make",
				header: "Make",
				cell: (info) => {
					const row = info.row.original;
					return (
						<b className={!row.available ? "text-red-500" : ""}>
							{info.getValue() as string}
						</b>
					);
				},
			},
			{
				accessorKey: "model",
				header: "Model",
				cell: (info) => {
					const row = info.row.original;
					return (
						<b className={!row.available ? "text-red-500" : ""}>
							{info.getValue() as string}
						</b>
					);
				},
			},
			{
				accessorKey: "qty",
				header: "Quantity",
			},
			{
				accessorKey: "equipmentType",
				header: "Type",
			},
			{
				accessorKey: "description",
				header: "Description",
			},
			{
				accessorKey: "age",
				header: "Age (years)",
			},
			{
				accessorKey: "os",
				header: "Operating System",
			},
			{
				accessorKey: "scanRate",
				header: "Scan Rate",
			},
			{
				accessorKey: "errorRate",
				header: "Error Rate",
				cell: (info) => `${((info.getValue() as number) * 100).toFixed(2)}%`,
			},
			{
				accessorKey: "reliability",
				header: "Reliability",
			},
			{
				accessorKey: "certification",
				header: "Certification",
			},
		],
		[],
	);

	return (
		<Card className={className}>
			<DataTable className="h-full" data={fakeData} columns={columns} />
		</Card>
	);
};
