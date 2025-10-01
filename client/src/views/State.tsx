import { useParams } from "react-router";
import InteractiveMap from "../components/MapExplorer/InteractiveMap";

const StateView = () => {
	const { name } = useParams();
	const selectedState = decodeURIComponent(name || "");
	return (
		<>
			<h1>State: {selectedState}</h1>
			<InteractiveMap selectedCounty={null} selectedState={selectedState} />
		</>
	);
};

export default StateView;
