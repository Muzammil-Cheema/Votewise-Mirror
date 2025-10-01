import { useState } from "react";
import InteractiveMap from "./InteractiveMap";
import RegionDetails from "./RegionDetails/RegionDetails";

interface MapExplorerProps {
	style?: React.CSSProperties;
}

const MapExplorer = ({ style }: MapExplorerProps) => {
	const [selectedState, setSelectedState] = useState<string | null>(null);
	const [selectedCounty, setSelectedCounty] = useState<string | null>(null);

	return (
		<div className="relative" style={style}>
			<RegionDetails
				selectedState={selectedState}
				selectedCounty={selectedCounty}
				setSelectedState={setSelectedState}
				setSelectedCounty={setSelectedCounty}
			/>
			<InteractiveMap
				selectedState={selectedState}
				selectedCounty={selectedCounty}
				setSelectedState={setSelectedState}
				setSelectedCounty={setSelectedCounty}
			/>
		</div>
	);
};

export default MapExplorer;
