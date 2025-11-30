import { useGetRegistrationEAVSRegions } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { Table } from "@components/Table";

interface RegistrationPartyBreakdownTableProps {
	className?: string;
	state: string;
}

// GUI-17. Display voter registration data
export const RegistrationPartyBreakdownTable = ({
	className = "",
	state,
}: RegistrationPartyBreakdownTableProps) => {
	const { data, isLoading, error } = useGetRegistrationEAVSRegions(state);

	return (
		<Card className={`overflow-auto ${className}`}>
			<DataGuard isLoading={isLoading} error={error} dataLength={data?.length}>
				<Table
					className="h-full"
					data={data ?? []}
					fields={[
						"jurisdictionName",
						"totalVoters",
						"demCount",
						"repCount",
						"npaCount",
					]}
					headers={{
						jurisdictionName: "Jurisdiction",
						totalVoters: "Total Voters",
						demCount: "Democrats",
						repCount: "Republicans",
						npaCount: "No Party Affiliation",
					}}
					rowKey="fipsCode"
					pagination="auto"
				/>
			</DataGuard>
		</Card>
	);
};
