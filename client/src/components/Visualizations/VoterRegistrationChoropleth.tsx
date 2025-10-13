import { type BrewerPaletteName, fadeColor } from "../../utils";
import Card from "../Card";
import InteractiveMap from "../MapExplorer/InteractiveMap";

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
	const buckets = 5;
	const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));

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
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-[445] flex flex-col gap-2">
						{shades.map((shade) => (
							<div key={shade} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: fadeColor(color, shade) }}
								></div>
								<div>{Math.round(shade * 100)}%</div>
							</div>
						))}
					</div>
				</InteractiveMap>
			}
		/>
	);
};

export default VoterRegistrationChoropleth;
