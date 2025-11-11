import { useState } from "react";
import VoterRegistrationChoropleth from "../components/VoterRegistration/VoterRegistrationChoropleth";
import VoterRegistrationComparison from "../components/VoterRegistration/VoterRegistrationComparison";
import VoterRegistrationList from "../components/VoterRegistration/VoterRegistrationList";
import VoterRegistrationTable from "../components/VoterRegistration/VoterRegistrationTable";

const VoterRegistration = () => {
	const [state, setState] = useState<string | null>(null);
	const [county, setCounty] = useState<string | null>(null);

	return (
		<div className="p-4 flex-1 grid grid-cols-2 gap-4 h-full overflow-auto">
			<VoterRegistrationChoropleth
				className="row-span-3"
				state={state}
				county={county}
				setState={setState}
				setCounty={setCounty}
			/>
			<VoterRegistrationComparison />
			<VoterRegistrationTable />
			<VoterRegistrationList state={state} county={county} />
		</div>
	);
};

export default VoterRegistration;
