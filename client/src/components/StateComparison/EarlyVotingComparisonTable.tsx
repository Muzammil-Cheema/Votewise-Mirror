import statesMetadata from "../../data/statesMetadata.json";
import { randomFloat } from "../../utils";
import Card from "../Card";
import Table from "../Table";

// Compare our two chosen Democratic v. Republican states' early voting stats
interface EarlyVotingComparisonTableItem {
	id: number;
	state: string;
	totalEarly: number;
	totalEarlyRate: number;
	inPersonEarly: number;
	mailEarly: number;
}

const fakeData: EarlyVotingComparisonTableItem[] = Object.keys(
	statesMetadata.states,
)
	.filter(
		(state) =>
			state === statesMetadata.votingAnalysisDemocrat ||
			state === statesMetadata.votingAnalysisRepublican,
	)
	.map((state, i) => {
		const totalVotes = Math.floor(5000 + Math.random() * 50000);
		const totalEarly = Math.floor(totalVotes * randomFloat(0.2, 0.5));
		const inPersonEarly = Math.floor(totalEarly * randomFloat(0.3, 0.9));
		const mailEarly = totalEarly - inPersonEarly;
		const totalEarlyRate = (totalEarly / totalVotes) * 100;

		return {
			id: i,
			state,
			totalEarly,
			totalEarlyRate,
			inPersonEarly,
			mailEarly,
		};
	});

interface EarlyVotingComparisonTableProps {
	className?: string;
}

const EarlyVotingComparisonTable = ({
	className = "",
}: EarlyVotingComparisonTableProps) => {
	return (
		<Card
			className={className}
			feature={
				<Table
					fields={[
						"state",
						"totalEarly",
						"totalEarlyRate",
						"inPersonEarly",
						"mailEarly",
					]}
					headers={{
						state: "State",
						totalEarly: "Early Voting Total",
						totalEarlyRate: "Early Voting Rate",
						inPersonEarly: "In-Person Early Voters",
						mailEarly: "Mail-In Voters",
					}}
					data={fakeData}
					rowKey={"id"}
					pageSize={2}
					renderers={{
						totalEarlyRate: (value: unknown) =>
							`${(value as number).toFixed(2)}%`,
						totalEarly: (value: unknown) => (value as number).toLocaleString(),
						inPersonEarly: (value: unknown) =>
							(value as number).toLocaleString(),
						mailEarly: (value: unknown) => (value as number).toLocaleString(),
					}}
				/>
			}
			title="Early Voting Comparison"
			description={
				<>
					A comparison of early voting statistics between a Republican dominated
					state ({statesMetadata.votingAnalysisRepublican}) and a Democrat
					dominated state ({statesMetadata.votingAnalysisDemocrat}).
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
export default EarlyVotingComparisonTable;
