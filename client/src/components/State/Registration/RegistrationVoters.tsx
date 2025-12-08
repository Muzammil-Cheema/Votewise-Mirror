import type { RegisteredVoterDTO } from "@api/votewise/openAPIDefinition.schemas";
import { useGetRegisteredVoters } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { DataTable } from "@components/DataTable";
import { InteractiveMap } from "@components/InteractiveMap";
import type { ColumnDef } from "@tanstack/react-table";
import { useMemo, useState } from "react";

interface RegistrationVotersProps {
	className?: string;
	state: string;
}

// GUI-19. Display registered voters (required)
export const RegistrationVoters = ({
	className = "",
	state,
}: RegistrationVotersProps) => {
	const [county, setCounty] = useState<string | null>(null);
	const [fipsCode, setFipsCode] = useState<string | null>(null);
	const [partyFilter, setPartyFilter] = useState<string>("ALL");
	// const [search, setSearch] = useState<string>("");

	const { isLoading, error, data } = useGetRegisteredVoters(fipsCode ?? "", {
		query: { enabled: !!fipsCode },
	});

	const filteredData = data?.filter((voter) => {
		const matchesParty =
			partyFilter === "ALL" || voter.partyAffiliation === partyFilter;
		// const searchLower = search.toLowerCase();
		// const matchesSearch =
		// 	!search ||
		// 	voter.firstName?.toLowerCase().includes(searchLower) ||
		// 	voter.middleName?.toLowerCase().includes(searchLower) ||
		// 	voter.lastName?.toLowerCase().includes(searchLower);
		return matchesParty;
	});

	const columns = useMemo<ColumnDef<RegisteredVoterDTO>[]>(
		() => [
			{
				accessorKey: "firstName",
				header: "First Name",
			},
			{
				accessorKey: "middleName",
				header: "Middle Name",
			},
			{
				accessorKey: "lastName",
				header: "Last Name",
			},
			{
				accessorKey: "suffix",
				header: "Suffix",
			},
			{
				accessorKey: "partyAffiliation",
				header: "Party",
				cell: (info) => {
					const party = info.getValue() as string | null;
					if (party === "DEM") return <span className="text-blue-600">D</span>;
					if (party === "REP") return <span className="text-red-600">R</span>;
					if (party === "NPA") return null;
					return party;
				},
			},
		],
		[],
	);

	return (
		<>
			<Card className={`flex-1 ${className}`}>
				<InteractiveMap
					state={state}
					county={county}
					setCounty={setCounty}
					onCountyClick={(properties) => {
						const fips = properties?.GEO_ID?.split("US")[1];
						setFipsCode(fips ?? null);
					}}
				/>
			</Card>
			<Card className={`flex-1 overflow-auto ${className}`}>
				{!county ? (
					<div className="flex h-full items-center">
						Please select a county on the map.
					</div>
				) : (
					<DataGuard
						isLoading={isLoading}
						loadingMessage={`Loading ${county} County...`}
						error={error}
						dataLength={data?.length ?? 0}
					>
						<div className="flex flex-col w-full h-full">
							<div className="flex gap-2 p-4 items-center bg-base-100">
								<span className="text-sm">Party:</span>
								<select
									className="select select-sm select-bordered"
									value={partyFilter}
									onChange={(e) => setPartyFilter(e.target.value)}
								>
									<option value="ALL">All Parties</option>
									<option value="DEM">Democrat</option>
									<option value="REP">Republican</option>
									<option value="NPA">No Party Affiliation</option>
								</select>
							</div>
							<DataTable
								data={filteredData ?? []}
								columns={columns}
								globalFilter
							/>
						</div>
					</DataGuard>
				)}
			</Card>
		</>
	);
};
