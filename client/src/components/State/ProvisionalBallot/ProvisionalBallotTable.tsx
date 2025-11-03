import { useGetProvisionalBallots } from "../../../api/votewise/state-controller/state-controller";
import Card from "../../Card";
import Table from "../../Table";

interface ProvisionalBallotTableProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-4. Provisional ballot table (required)
const ProvisionalBallotTable = ({
	className = "",
	stateAbbr,
}: ProvisionalBallotTableProps) => {
	const { data, isLoading, error } = useGetProvisionalBallots(stateAbbr);

	return (
		<Card
			className={`overflow-auto ${className}`}
			feature={
				<>
					{isLoading && <div>Loading...</div>}
					{!!error && <div>Error loading data.</div>}
					{data && data.length === 0 && <div>No data available.</div>}
					{data && data.length > 0 && (
						<Table
							className="h-full"
							data={data}
							fields={[
								"jurisdictionName",
								"totalCast",
								"rejected",
								"voterNotOnList",
								"voterLackedId",
								"electionOfficialChallengedEligibility",
								"anotherPersonChallengedEligibility",
								"voterNotResident",
								"voterRegistrationNotUpdated",
								"voterDidNotSurrenderMailBallot",
								"judgeExtendedVotingHours",
								"voterUsedSdr",
							]}
							headers={{
								jurisdictionName: "Jurisdiction Name",
								totalCast: "Total Cast",
								rejected: "Total Rejected",
								voterNotOnList: "Voter Not on List",
								voterLackedId: "Voter Lacked ID",
								electionOfficialChallengedEligibility:
									"Election Official Challenged Eligibility",
								anotherPersonChallengedEligibility:
									"Another Person Challenged Eligibility",
								voterNotResident: "Voter Not Resident",
								voterRegistrationNotUpdated: "Voter Registration Not Updated",
								voterDidNotSurrenderMailBallot:
									"Voter Did Not Surrender Mail Ballot",
								judgeExtendedVotingHours: "Judge Extended Voting Hours",
								voterUsedSdr: "Voter Used SDR",
							}}
							rowKey="fipsCode"
							pagination={true}
							pageSize={10}
						/>
					)}
				</>
			}
		/>
	);
};

export default ProvisionalBallotTable;
