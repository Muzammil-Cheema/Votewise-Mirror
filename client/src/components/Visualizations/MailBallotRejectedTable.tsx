import { useGetMailBallotsRejected } from "../../api/test-controller/test-controller";
import Table from "../Table";

interface MailBallotRejectedTableProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedTable = ({
	className,
	stateAbbr,
}: MailBallotRejectedTableProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected({
		stateAbbr,
	});

	return (
		<div
			className={`card bg-base-200 shadow-sm overflow-auto ${className ?? ""}`}
		>
			<figure className="p-4 pb-0">
				{isLoading && <div>Loading...</div>}
				{!!error && <div>Error loading data.</div>}
				{data && data.length === 0 && <div>No data available.</div>}
				{data && data.length > 0 && (
					<Table
						className="w-full"
						data={data}
						fields={[
							"jurisdictionName",
							"totalRejected",
							"totalCounted",
							"c9b",
							"c9c",
							"c9d",
							"c9e",
							"c9f",
							"c9g",
							"c9h",
							"c9i",
							"c9j",
							"c9k",
							"c9l",
							"c9m",
							"c9n",
							"c9o",
							"c9p",
							"c9q",
						]}
						headers={{
							jurisdictionName: "Jurisdiction",
							totalRejected: "Total Mail Ballots Rejected",
							totalCounted: "Total Mail Ballots Counted",
							c9b: "Rejected Because Late",
							c9c: "Rejected Because Missing Voter Signature",
							c9d: "Rejected Because Missing Witness Signature",
							c9e: "Rejected Because Non-Matching Voter Signature",
							c9f: "Rejected Because Unofficial Envelope",
							c9g: "Rejected Because Ballot Missing from Envelope",
							c9h: "Rejected Because No Secrecy Envelope",
							c9i: "Rejected Because Multiple Ballots in One Envelope",
							c9j: "Rejected Because Envelope Not Sealed",
							c9k: "Rejected Because No Postmark",
							c9l: "Rejected Because No Resident Address on Envelope",
							c9m: "Rejected Because Voter Deceased",
							c9n: "Rejected Because Voter Already Voted",
							c9o: "Rejected Because Missing Documentation",
							c9p: "Rejected Because Voter Not Eligible",
							c9q: "Rejected Because No Ballot Application",
						}}
						rowKey="fipscode"
						pagination={true}
						pageSize={4}
					/>
				)}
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
