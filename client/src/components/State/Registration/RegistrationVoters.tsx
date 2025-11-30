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

	const { isLoading, error, data } = useGetRegisteredVoters(fipsCode ?? "", {
		query: { enabled: !!fipsCode },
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
							data={data ?? []}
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
						/>
					</DataGuard>
				)}
			</Card>
		</>
	);
};
