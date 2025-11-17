import states from "../../data/states.json";
import Card from "../Card";
import Table from "../Table";

const VoterRegistrationComparison = () => {
	const fakeData = [
		{
			stateAbbr: `${states.votingAnalysisDemocrat}`,
			regRate: 44.534,
			turnout: 56.923,
		},
		{
			stateAbbr: `${states.votingAnalysisRepublican}`,
			regRate: 35.685,
			turnout: 53.123,
		},
	];

	const renderPercentage = (value: unknown) =>
		`${(value as number).toFixed(1)}%`;

	return (
		<Card
			feature={
				<Table
					data={fakeData}
					rowKey={"stateAbbr"}
					headers={{
						stateAbbr: "State",
						regRate: "Registration Rate",
						turnout: "Turnout",
					}}
					renderers={{
						stateAbbr: (value: unknown) =>
							states.names[value as keyof typeof states.names],
						regRate: renderPercentage,
						turnout: renderPercentage,
					}}
				/>
			}
		/>
	);
};

export default VoterRegistrationComparison;
