import statesMetaData from "../../data/statesMetadata.json";
import Card from "../Card";
import Table from "../Table";

const VoterRegistrationComparison = () => {
	const fakeData = [
		{
			state: `${statesMetaData.votingAnalysisDemocrat}`,
			regRate: 44.534,
			turnout: 56.923,
		},
		{
			state: `${statesMetaData.votingAnalysisRepublican}`,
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
					rowKey={"state"}
					headers={{
						state: "State",
						regRate: "Registration Rate",
						turnout: "Turnout",
					}}
					renderers={{
						regRate: renderPercentage,
						turnout: renderPercentage,
					}}
				/>
			}
		/>
	);
};

export default VoterRegistrationComparison;
