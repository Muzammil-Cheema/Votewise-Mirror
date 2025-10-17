import statesMetadata from "../../data/statesMetadata.json";
import { randomFloat } from "../../utils";
import Card from "../Card";
import Table from "../Table";

const formatNumber = (value: unknown) => (value as number).toLocaleString();
const formatPercent = (value: unknown) => `${(value as number).toFixed(2)}%`;

// Compare our two chosen Democratic v. Republican states' early voting stats
interface VoterRegistrationComparisonTableItem {
	id: number;
	state: string;
	VEP: number;
	totalReg: number;
	totalRegPercent: number;
	turnout: number;
	turnoutPercent: number;
}

const fakeData: VoterRegistrationComparisonTableItem[] = Object.keys(
	statesMetadata.states,
)
	.filter(
		(state) =>
			state === statesMetadata.votingAnalysisDemocrat ||
			state === statesMetadata.votingAnalysisRepublican,
	)
	.map((state, i) => {
		const VEP = Math.floor(500000 + Math.random() * 2000000);
		const totalReg = Math.floor(randomFloat(0.29039851, 0.8308914) * VEP);
		const totalRegPercent = (totalReg / VEP) * 100;
		const turnout = Math.floor(randomFloat(0.378319075, 0.728489) * totalReg);
		const turnoutPercent = (turnout / totalReg) * 100;

		return {
			id: i,
			state,
			VEP,
			totalReg,
			totalRegPercent,
			turnout,
			turnoutPercent,
		};
	});

interface VoterRegistrationComparisonTableProps {
	className?: string;
}

const VoterRegistrationComparisonTable = ({
	className = "",
}: VoterRegistrationComparisonTableProps) => {
	return (
		<Card
			className={className}
			feature={
				<Table
					fields={[
						"state",
						"VEP",
						"totalReg",
						"totalRegPercent",
						"turnout",
						"turnoutPercent",
					]}
					headers={{
						state: "State",
						VEP: "Voting Eligible Population",
						totalReg: "Total Registered Voters",
						totalRegPercent: "Voter Registration Rate",
						turnout: "Voter Turnout Total",
						turnoutPercent: "Voter Turnout Rate",
					}}
					data={fakeData}
					rowKey={"id"}
					pageSize={2}
					renderers={{
						VEP: formatNumber,
						totalReg: formatNumber,
						totalRegPercent: formatPercent,
						turnout: formatNumber,
						turnoutPercent: formatPercent,
					}}
				/>
			}
			title="Voter Registration Comparison"
			description={
				<>
					A comparison of voter registration statistics between a Republican
					dominated state ({statesMetadata.votingAnalysisRepublican}) and a
					Democrat dominated state ({statesMetadata.votingAnalysisDemocrat}). We
					use voter eligible population (VEP) numbers from the{" "}
					<a
						className="link"
						href="https://election.lab.ufl.edu/2024-general-election-turnout/"
					>
						UF Election Project
					</a>
					.
				</>
			}
		/>
	);
};

/* EAVS Columns
F1a: total votes counted
F1d: mail-in voting (will count as early)
F1f: In-person early voting 
*/
export default VoterRegistrationComparisonTable;
