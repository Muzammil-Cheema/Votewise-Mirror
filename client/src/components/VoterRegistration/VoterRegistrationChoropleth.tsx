import {
	type BrewerPaletteName,
	getChoroplethScale,
} from "../../utils/index.tsx";
import Card from "../Card";
import InteractiveMap from "../InteractiveMap";

interface VoterRegistrationChoroplethProps {
	className?: string;
	state: string | null;
	county: string | null;
	setState: React.Dispatch<React.SetStateAction<string | null>>;
	setCounty: React.Dispatch<React.SetStateAction<string | null>>;
	color?: BrewerPaletteName;
}

const VoterRegistrationChoropleth = ({
	className = "",
	state,
	county,
	setState,
	setCounty,
	color = "YlGnBu",
}: VoterRegistrationChoroplethProps) => {
	const choroplethScale = getChoroplethScale({
		palette: color,
		buckets: 5,
		max: 0.2,
		showAboveMax: true,
		label: (num) => `${Math.round(num * 100)}%`,
	});

	return (
		<Card
			className={className}
			feature={
				<InteractiveMap
					className={className}
					state={state}
					county={county}
					setState={setState}
					setCounty={setCounty}
					legend={choroplethScale.legend}
				/>
			}
		/>
	);
};

export default VoterRegistrationChoropleth;
