import { formatNumber, formatPercent } from "@utils";
import type { VoterRegistrationStateComparison } from "../../api/votewise/openAPIDefinition.schemas.ts";
import states from "../../data/states.json";
import Card from "../Card";
import DataGuard from "../DataGuard.tsx";
import Table from "../Table";

interface VoterRegistrationComparisonTableProps {
	className?: string;
	voterRegistration?: VoterRegistrationStateComparison[];
	isLoading: boolean;
	error: unknown;
}

const VoterRegistrationComparisonTable = ({
	className = "",
	voterRegistration = [],
	isLoading,
	error,
}: VoterRegistrationComparisonTableProps) => (
	<Card
		className={className}
		feature={
			<DataGuard
				isLoading={isLoading}
				error={error}
				dataLength={voterRegistration.length}
			>
				<Table
					fields={[
						"stateAbbr",
						"eligibleVoters",
						"registeredVoters",
						"registrationRate",
						"voterTurnout",
						"voterTurnoutRate",
					]}
					headers={{
						stateAbbr: "State",
						eligibleVoters: "Voting Age Population",
						registeredVoters: "Total Registered Voters",
						registrationRate: "Voter Registration Rate",
						voterTurnout: "Voter Turnout",
						voterTurnoutRate: "Voter Turnout Rate",
					}}
					data={voterRegistration}
					rowKey={"stateAbbr"}
					pageSize={2}
					renderers={{
						stateAbbr: (value: unknown) =>
							states.names[value as keyof typeof states.names],
						eligibleVoters: formatNumber,
						registeredVoters: formatNumber,
						registrationRate: formatPercent,
						voterTurnout: formatNumber,
						voterTurnoutRate: formatPercent,
					}}
				/>
			</DataGuard>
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

/* EAVS Columns
F1a: Total votes cast
A1a: Total registered voters

UF election project
VEP: 
*/
export default VoterRegistrationComparisonTable;
