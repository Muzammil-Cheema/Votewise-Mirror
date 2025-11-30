import { useGetRegisteredVoters } from "@api/votewise/voting-registration-controller/voting-registration-controller";
import { Card } from "@components/Card";
import { DataGuard } from "@components/DataGuard";
import { InteractiveMap } from "@components/InteractiveMap";
import { Table } from "@components/Table";
import { useState } from "react";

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

	return (
		<>
			<Card className={className}>
				<InteractiveMap
					state={state}
					county={county}
					setCounty={setCounty}
					onCountyClick={(properties) => {
						const fips = properties?.GEO_ID?.split("US")[1];
						setFipsCode(fips ?? null);
						console.log(fips);
					}}
				/>
			</Card>
			<Card className={`overflow-auto ${className}`}>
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
						<Table
							data={filteredData ?? []}
							rowKey="id"
							fields={[
								"firstName",
								"middleName",
								"lastName",
								"suffix",
								"partyAffiliation",
							]}
							headers={{
								firstName: "First Name",
								middleName: "Middle Name",
								lastName: "Last Name",
								suffix: "Suffix",
								partyAffiliation: "Party",
							}}
							renderers={{
								partyAffiliation: (party) => {
									if (party === "DEM")
										return <span className="text-blue-600">D</span>;
									if (party === "REP")
										return <span className="text-red-600">R</span>;
									if (party === "NPA") return null;
								},
							}}
							showAllNullColumns
							pagination
						>
							{/* <input
								type="text"
								className="input input-sm input-bordered"
								placeholder="Search"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
							/> */}
							<div className="flex gap-2 items-center ml-auto">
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
						</Table>
					</DataGuard>
				)}
			</Card>
		</>
	);
};
