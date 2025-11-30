import { InteractiveMap } from "@components/InteractiveMap";
import { useNavigate } from "react-router";

export const HomeView = () => {
	const navigate = useNavigate();

	return (
		<InteractiveMap
			county={null}
			state={null}
			onStateClick={(state) => navigate(`/state/${state?.STATE_ABBR}`)}
		/>
	);
};
