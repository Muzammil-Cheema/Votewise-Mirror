import { useGetMailBallotsRejected } from "../../../api/votewise/state-controller/state-controller";
import Card from "../../Card";
import Table from "../../Table";

interface MailBallotRejectedTableProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedTable = ({
	className = "",
	stateAbbr,
}: MailBallotRejectedTableProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected(stateAbbr);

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
								"totalRejected",
								"late",
								"missingVoterSignature",
								"missingWitnessSignature",
								"nonMatchingVoterSignature",
								"unofficialEnvelope",
								"ballotMissingFromEnvelope",
								"noSecrecyEnvelope",
								"multipleBallotsInOneEnvelope",
								"envelopeNotSealed",
								"noPostmark",
								"noResidentAddressOnEnvelope",
								"voterDeceased",
								"voterAlreadyVoted",
								"missingDocumentation",
								"voterNotEligible",
								"noBallotApplication",
							]}
							headers={{
								jurisdictionName: "Jurisdiction",
								totalRejected: "Total Mail Ballots Rejected",
								late: "Rejected Because Late",
								missingVoterSignature:
									"Rejected Because Missing Voter Signature",
								missingWitnessSignature:
									"Rejected Because Missing Witness Signature",
								nonMatchingVoterSignature:
									"Rejected Because Non-Matching Voter Signature",
								unofficialEnvelope: "Rejected Because Unofficial Envelope",
								ballotMissingFromEnvelope:
									"Rejected Because Ballot Missing from Envelope",
								noSecrecyEnvelope: "Rejected Because No Secrecy Envelope",
								multipleBallotsInOneEnvelope:
									"Rejected Because Multiple Ballots in One Envelope",
								envelopeNotSealed: "Rejected Because Envelope Not Sealed",
								noPostmark: "Rejected Because No Postmark",
								noResidentAddressOnEnvelope:
									"Rejected Because No Resident Address on Envelope",
								voterDeceased: "Rejected Because Voter Deceased",
								voterAlreadyVoted: "Rejected Because Voter Already Voted",
								missingDocumentation: "Rejected Because Missing Documentation",
								voterNotEligible: "Rejected Because Voter Not Eligible",
								noBallotApplication: "Rejected Because No Ballot Application",
							}}
							rowKey="fipsCode"
							pagination={true}
							pageSize={5}
						/>
					)}
				</>
			}
		/>
	);
};

export default MailBallotRejectedTable;
