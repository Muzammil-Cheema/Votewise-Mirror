import { type BrewerPaletteName, getChoroplethScale } from "../../utils";
import Card from "../Card";
import InteractiveMap from "../InteractiveMap";

interface VoterRegistrationChoroplethProps {
	className?: string;
	selectedState: string | null;
	selectedCounty: string | null;
	setSelectedState: React.Dispatch<React.SetStateAction<string | null>>;
	setSelectedCounty: React.Dispatch<React.SetStateAction<string | null>>;
	color?: BrewerPaletteName;
}

const VoterRegistrationChoropleth = ({
	className = "",
	selectedState,
	selectedCounty,
	setSelectedState,
	setSelectedCounty,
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
					selectedState={selectedState}
					selectedCounty={selectedCounty}
					setSelectedState={setSelectedState}
					setSelectedCounty={setSelectedCounty}
					legend={choroplethScale.legend}
				/>
			}
		/>
	);
};

export default VoterRegistrationChoropleth;
