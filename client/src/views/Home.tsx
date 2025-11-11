import { useNavigate } from "react-router";
import InteractiveMap from "../components/InteractiveMap";

const HomeView = () => {
	const navigate = useNavigate();

	return (
		<InteractiveMap
			county={null}
			state={null}
			onStateClick={(state) => navigate(`/state/${state}`)}
		/>
	);
};

export default HomeView;
