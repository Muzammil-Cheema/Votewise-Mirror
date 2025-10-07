import Table from "../Table";

interface MailBallotRejectedTableItem {
	id: number;
	regionName: string;
	Late: number;
	MissingVoterSignature: number;
	MissingWitnessSignature: number;
	NonMatchingVoterSignature: number;
	UnofficialEnvelope: number;
	NoSecrecyEnvelope: number;
	MultipleBallots: number;
	EnvelopeNotSealed: number;
	NoPostmark: number;
	NoResidentAddress: number;
	VoterDeceased: number;
	MissingDocumentation: number;
	VoterNotEligible: number;
	NoBallotApplication: number;
	Other: number;
}
const fakeData: MailBallotRejectedTableItem[] = Array.from(
	{ length: 50 },
	(_, i) => ({
		id: i,
		regionName: `Region ${i + 1}`,
		Late: Math.floor(Math.random() * 100),
		MissingVoterSignature: Math.floor(Math.random() * 100),
		MissingWitnessSignature: Math.floor(Math.random() * 100),
		NonMatchingVoterSignature: Math.floor(Math.random() * 100),
		UnofficialEnvelope: Math.floor(Math.random() * 100),
		NoSecrecyEnvelope: Math.floor(Math.random() * 100),
		MultipleBallots: Math.floor(Math.random() * 100),
		EnvelopeNotSealed: Math.floor(Math.random() * 100),
		NoPostmark: Math.floor(Math.random() * 100),
		NoResidentAddress: Math.floor(Math.random() * 100),
		VoterDeceased: Math.floor(Math.random() * 100),
		MissingDocumentation: Math.floor(Math.random() * 100),
		VoterNotEligible: Math.floor(Math.random() * 100),
		NoBallotApplication: Math.floor(Math.random() * 100),
		Other: Math.floor(Math.random() * 100),
	}),
);

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedTable = () => {
	return (
		<div className="card bg-base-200 shadow-sm">
			<figure className="min-h-80 p-4 pb-0">
				<Table
					data={fakeData}
					fields={
						Object.keys(fakeData[0]) as (keyof MailBallotRejectedTableItem)[]
					}
					headers={{
						id: "ID",
						regionName: "Region Name",
						Late: "Late",
						MissingVoterSignature: "Missing Voter Signature",
						MissingWitnessSignature: "Missing Witness Signature",
						NonMatchingVoterSignature: "Non-Matching Voter Signature",
						UnofficialEnvelope: "Unofficial Envelope",
						NoSecrecyEnvelope: "No Secrecy Envelope",
						MultipleBallots: "Multiple Ballots",
						EnvelopeNotSealed: "Envelope Not Sealed",
						NoPostmark: "No Postmark",
						NoResidentAddress: "No Resident Address",
						VoterDeceased: "Voter Deceased",
						MissingDocumentation: "Missing Documentation",
						VoterNotEligible: "Voter Not Eligible",
						NoBallotApplication: "No Ballot Application",
						Other: "Other",
					}}
					rowKey="id"
					pagination={true}
					pageSize={10}
				/>
			</figure>
			<div className="card-body">
				<h2 className="card-title">Mail Ballots Rejected by Region</h2>
				<p>
					Mail ballots rejected by region, providing a regional breakdown.
					Higher counts may reflect larger populations or differing election-day
					circumstances.
				</p>
			</div>
		</div>
	);
};

export default MailBallotRejectedTable;
