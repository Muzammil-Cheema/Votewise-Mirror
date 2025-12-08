import type { MailBallotsRejectedDTO } from "@api/votewise/openAPIDefinition.schemas";
import { useGetMailBallotsRejected } from "@api/votewise/state-controller/state-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

interface MailBallotRejectedTableProps {
	className?: string;
	state: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
export const MailBallotRejectedTable = ({
	className = "",
	state,
}: MailBallotRejectedTableProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected(state);

	const columns = useMemo<ColumnDef<MailBallotsRejectedDTO>[]>(
		() => [
			{
				accessorKey: "jurisdictionName",
				header: "Jurisdiction",
			},
			{
				accessorKey: "totalRejected",
				header: "Total Mail Ballots Rejected",
			},
			{
				accessorKey: "late",
				header: "Rejected Because Late",
			},
			{
				accessorKey: "missingVoterSignature",
				header: "Rejected Because Missing Voter Signature",
			},
			{
				accessorKey: "missingWitnessSignature",
				header: "Rejected Because Missing Witness Signature",
			},
			{
				accessorKey: "nonMatchingVoterSignature",
				header: "Rejected Because Non-Matching Voter Signature",
			},
			{
				accessorKey: "unofficialEnvelope",
				header: "Rejected Because Unofficial Envelope",
			},
			{
				accessorKey: "ballotMissingFromEnvelope",
				header: "Rejected Because Ballot Missing from Envelope",
			},
			{
				accessorKey: "noSecrecyEnvelope",
				header: "Rejected Because No Secrecy Envelope",
			},
			{
				accessorKey: "multipleBallotsInOneEnvelope",
				header: "Rejected Because Multiple Ballots in One Envelope",
			},
			{
				accessorKey: "envelopeNotSealed",
				header: "Rejected Because Envelope Not Sealed",
			},
			{
				accessorKey: "noPostmark",
				header: "Rejected Because No Postmark",
			},
			{
				accessorKey: "noResidentAddressOnEnvelope",
				header: "Rejected Because No Resident Address on Envelope",
			},
			{
				accessorKey: "voterDeceased",
				header: "Rejected Because Voter Deceased",
			},
			{
				accessorKey: "voterAlreadyVoted",
				header: "Rejected Because Voter Already Voted",
			},
			{
				accessorKey: "missingDocumentation",
				header: "Rejected Because Missing Documentation",
			},
			{
				accessorKey: "voterNotEligible",
				header: "Rejected Because Voter Not Eligible",
			},
			{
				accessorKey: "noBallotApplication",
				header: "Rejected Because No Ballot Application",
			},
		],
		[],
	);

	return (
		<Card className={className}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<DataTable className="h-full" data={data ?? []} columns={columns} />
			</DataGuard>
		</Card>
	);
};
