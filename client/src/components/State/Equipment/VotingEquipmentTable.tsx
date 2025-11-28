// GUI-6. State voting equipment summary (required)

import Card from "../../Card";
import Table from "../../Table";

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
const VotingEquipmentTable = ({
	className = "",
}: VotingEquipmentTableProps) => {
	return (
		<Card
			className={className}
			feature={
				<Table
					className="h-full"
					data={fakeData}
					headers={{
						age: "Age (years)",
						certification: "Certification",
						description: "Description",
						equipmentType: "Type",
						errorRate: "Error Rate",
						id: "ID",
						make: "Make",
						model: "Model",
						os: "Operating System",
						qty: "Quantity",
						reliability: "Reliability",
						scanRate: "Scan Rate",
					}}
					fields={[
						"make",
						"model",
						"qty",
						"equipmentType",
						"description",
						"age",
						"os",
						"scanRate",
						"errorRate",
						"reliability",
						"certification",
					]}
					renderers={{
						errorRate: (value) => `${((value as number) * 100).toFixed(2)}%`,
						make: (value, row) => (
							<b className={!row.available ? "text-red-500" : ""}>
								{value as string}
							</b>
						),
						model: (value, row) => (
							<b className={!row.available ? "text-red-500" : ""}>
								{value as string}
							</b>
						),
					}}
					rowKey={"id"}
					pagination={true}
					pageSize={15}
				/>
			}
		/>
	);
};

export default VotingEquipmentTable;
