import "./RegionDetails.css";

interface RegionDetailsProps {
	selectedState: string | null;
	selectedCounty: string | null;
}

const RegionDetails: React.FC<RegionDetailsProps> = ({
	selectedState,
	selectedCounty,
}) => {
	return (
		<div className={`region-details-container ${selectedState ? "open" : ""}`}>
			<div className="region-details">
				<ul>
					<li>Selected State: {selectedState}</li>
					<li>Selected County: {selectedCounty}</li>
				</ul>
			</div>
		</div>
	);
};

export default RegionDetails;
