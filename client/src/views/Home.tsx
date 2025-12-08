import { InteractiveMap } from "@components/InteractiveMap";
import { useNavigate } from "@tanstack/react-router";

export const HomeView = () => {
	const navigate = useNavigate();

	return (
		<InteractiveMap
			county={null}
			state={null}
			onStateClick={(state) =>
				navigate({
					to: "/state/$name",
					params: { name: state?.STATE_ABBR ?? "" },
				})
			}
		/>
	);
};
