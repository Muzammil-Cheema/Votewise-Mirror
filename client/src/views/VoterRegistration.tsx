import { useState } from "react";
import VoterRegistrationChoropleth from "../components/VoterRegistration/VoterRegistrationChoropleth";
import VoterRegistrationComparison from "../components/VoterRegistration/VoterRegistrationComparison";
import VoterRegistrationList from "../components/VoterRegistration/VoterRegistrationList";
import VoterRegistrationTable from "../components/VoterRegistration/VoterRegistrationTable";

const VoterRegistration = () => {
	const [selectedState, setSelectedState] = useState<string | null>(null);
	const [selectedCounty, setSelectedCounty] = useState<string | null>(null);

	return (
		<div className="p-4 flex-1 grid grid-cols-2 gap-4 h-full overflow-auto">
			<VoterRegistrationChoropleth
				className="row-span-3"
				selectedState={selectedState}
				selectedCounty={selectedCounty}
				setSelectedState={setSelectedState}
				setSelectedCounty={setSelectedCounty}
			/>
			<VoterRegistrationComparison />
			<VoterRegistrationTable />
			<VoterRegistrationList
				selectedState={selectedState}
				selectedCounty={selectedCounty}
			/>
		</div>
	);
};

export default VoterRegistration;
