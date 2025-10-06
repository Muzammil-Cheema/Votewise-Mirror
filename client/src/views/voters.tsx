import RegistrationComparison from "../components/Visualizations/RegistrationComparison";
import RegistrationChoroplethAndTable from "../components/Visualizations/RegistrationTable";

const VoterRegistration = () => {
	return (
		<div className="p-4 flex flex-col gap-4 h-full overflow-auto">
			<div className="flex gap-4 flex-wrap">
				{/* GUI-17: Choropleth + Table */}
				<div className="flex-1">
					<RegistrationChoroplethAndTable />
				</div>
			</div>

			{/* GUI-18: Bubble overlay */}
			{/* <RegistrationBubbleChart /> */}

			{/* GUI-19: Click-to-open voter list */}
			{/* <VoterListDrawer /> */}

			{/* GUI-21: Compare registration + turnout */}
			<RegistrationComparison />
		</div>
	);
};

export default VoterRegistration;
