import VoterRegistrationChoropleth from "../components/Visualizations/VoterRegistrationChoropleth";
import VoterRegistrationTable from "../components/Visualizations/VoterRegistrationTable";
import VoterRegistrationComparison from "../components/Visualizations/VoterRegistrationComparison";

const VoterRegistration = () => {
	return (
		<div className="p-4 flex-1 grid grid-cols-2 gap-4 h-full overflow-auto">
			<VoterRegistrationChoropleth
				className="row-span-2"
				selectedState={null}
				selectedCounty={null}
				setSelectedState={() => {}}
				setSelectedCounty={() => {}}
			/>
			<VoterRegistrationTable />
			<VoterRegistrationComparison />
		</div>
	);
};

export default VoterRegistration;
