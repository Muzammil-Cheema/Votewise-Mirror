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
				>
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-445 flex flex-col gap-2">
						{choroplethScale.buckets.map((bucket) => (
							<div key={bucket.color} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: bucket.color }}
								></div>
								<div>{bucket.label}</div>
							</div>
						))}
					</div>
				</InteractiveMap>
			}
		/>
	);
};

export default VoterRegistrationChoropleth;
