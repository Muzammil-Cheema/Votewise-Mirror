import type { VoterRegistrationStateComparison } from "../../api/votewise/openAPIDefinition.schemas.ts";
import states from "../../data/states.json";
import {
	capitalizeWords,
	formatNumber,
	formatPercent,
} from "../../utils/index.ts";
import Card from "../Card";
import Table from "../Table";

// // Compare our two chosen Democratic v. Republican states' voter registration stats
// interface VoterRegistrationComparisonTableItem {
// 	id: number;
// 	state: string;
// 	VEP: number;
// 	totalReg: number;
// 	totalRegPercent: number;
// 	turnout: number;
// 	turnoutPercent: number;
// }

// const fakeData: VoterRegistrationComparisonTableItem[] = Object.keys(
// 	states.names,
// )
// 	.filter(
// 		(state) =>
// 			state === states.votingAnalysisDemocrat ||
// 			state === states.votingAnalysisRepublican,
// 	)
// 	.map((state, i) => {
// 		const VEP = Math.floor(500000 + Math.random() * 2000000);
// 		const totalReg = Math.floor(randomFloat(0.29039851, 0.8308914) * VEP);
// 		const totalRegPercent = (totalReg / VEP);
// 		const turnout = Math.floor(randomFloat(0.378319075, 0.728489) * totalReg);
// 		const turnoutPercent = (turnout / totalReg);

// 		return {
// 			id: i,
// 			state,
// 			VEP,
// 			totalReg,
// 			totalRegPercent,
// 			turnout,
// 			turnoutPercent,
// 		};
// 	});

interface VoterRegistrationComparisonTableProps {
	className?: string;
	voterRegistration?: VoterRegistrationStateComparison[];
	isLoading: boolean;
	error: unknown;
}

const VoterRegistrationComparisonTable = ({
	className = "",
	voterRegistration,
	isLoading,
	error,
}: VoterRegistrationComparisonTableProps) => {
	const filteredData = (voterRegistration ?? []).filter(
		(state) =>
			state.stateAbbr === states.votingAnalysisDemocrat ||
			state.stateAbbr === states.votingAnalysisRepublican,
	);
	return (
		<Card
			className={className}
			feature={
				<>
					{isLoading && <div>Loading...</div>}
					{error && <div>Error loading data</div>}
					<Table
						fields={[
							"stateFull",
							"eligibleVoters",
							"registeredVoters",
							"registrationRate",
							"voterTurnout",
							"voterTurnoutRate",
						]}
						headers={{
							stateFull: "State",
							eligibleVoters: "Voting Age Population",
							registeredVoters: "Total Registered Voters",
							registrationRate: "Voter Registration Rate",
							voterTurnout: "Voter Turnout",
							voterTurnoutRate: "Voter Turnout Rate",
						}}
						data={filteredData}
						rowKey={"stateAbbr"}
						pageSize={2}
						renderers={{
							stateFull: capitalizeWords,
							eligibleVoters: formatNumber,
							registeredVoters: formatNumber,
							registrationRate: formatPercent,
							voterTurnout: formatNumber,
							voterTurnoutRate: formatPercent,
						}}
					/>
				</>
			}
			title="Voter Registration Comparison"
			description={
				<>
					A comparison of voter registration statistics between a Republican
					dominated state (
					{
						states.names[
							states.votingAnalysisRepublican as keyof typeof states.names
						]
					}
					) and a Democrat dominated state (
					{
						states.names[
							states.votingAnalysisDemocrat as keyof typeof states.names
						]
					}
					). We use voter age population (VAP) numbers from the{" "}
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
F1a: Total votes cast
A1a: Total registered voters

UF election project
VEP: 
*/
export default VoterRegistrationComparisonTable;
