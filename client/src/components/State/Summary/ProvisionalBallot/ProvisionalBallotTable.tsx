import { useGetProvisionalBallots } from "../../../../api/votewise/state-controller/state-controller";
import Card from "../../../Card";
import DataGuard from "../../../DataGuard";
import Table from "../../../Table";

interface ProvisionalBallotTableProps {
	className?: string;
	state: string;
}

// Use case: GUI-4. Provisional ballot table (required)
const ProvisionalBallotTable = ({
	className = "",
	state,
}: ProvisionalBallotTableProps) => {
	const { data, isLoading, error } = useGetProvisionalBallots(state);

	return (
		<Card
			className={`overflow-auto ${className}`}
			feature={
				<DataGuard
					isLoading={isLoading}
					error={error}
					dataLength={data?.length}
				>
					<Table
						className="h-full"
						data={data ?? []}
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
				</DataGuard>
			}
		/>
	);
};

export default ProvisionalBallotTable;
