import { useState } from "react";
import InteractiveMap from "./InteractiveMap/InteractiveMap";
import RegionDetails from "./RegionDetails/RegionDetails";
import "./MapExplorer.css";

const MapExplorer: React.FC = () => {
	const [selectedState, setSelectedState] = useState<string | null>(null);
	const [selectedCounty, setSelectedCounty] = useState<string | null>(null);

	return (
		<div className="map-explorer">
			<RegionDetails
				selectedState={selectedState}
				selectedCounty={selectedCounty}
			/>
			<InteractiveMap
				selectedState={selectedState}
				setSelectedState={setSelectedState}
				selectedCounty={selectedCounty}
				setSelectedCounty={setSelectedCounty}
			/>
		</div>
	);
};
export default MapExplorer;
