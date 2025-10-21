import { useNavigate } from "react-router";
import InteractiveMap from "../components/InteractiveMap";

const HomeView = () => {
	const navigate = useNavigate();

	return (
		<InteractiveMap
			selectedCounty={null}
			selectedState={null}
			onStateClick={(selectedState) => navigate(`/state/${selectedState}`)}
		/>
	);
};

export default HomeView;
