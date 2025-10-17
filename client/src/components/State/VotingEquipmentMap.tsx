import { useGeoJSON } from "../../contexts/GeoJSONContext";
import Card from "../Card";
import InteractiveMap from "../MapExplorer/InteractiveMap";

const equipmentTypes = [
	"DRE w/o VVPAT",
	"DRE w/ VVPAT",
	"Ballot Marking Device",
	"Scanner",
] as const;
const equipmentTypeColors: Record<string, string> = {
	"DRE w/o VVPAT": "#1f77b4", // blue
	"DRE w/ VVPAT": "#ff7f0e", // orange
	"Ballot Marking Device": "#2ca02c", // green
	Scanner: "#d62728", // red
} as const;

interface VotingEquipmentMapProps {
	className?: string;
	selectedState: string;
}

// Use case: GUI-10. Display type of voting equipment (preferred)
const VotingEquipmentMap = ({
	className = "",
	selectedState,
}: VotingEquipmentMapProps) => {
	const { getCountiesInState } = useGeoJSON();

	const countyChoroplethData = getCountiesInState(
		selectedState,
	)?.features.reduce<Record<string, number>>((acc, county) => {
		acc[county.properties?.GEO_ID ?? ""] = Math.floor(
			Math.random() * equipmentTypes.length,
		);
		return acc;
	}, {});

	return (
		<Card
			className={className}
			feature={
				<InteractiveMap
					className="card shadow-sm"
					selectedCounty={null}
					selectedState={selectedState}
					countyChoroplethData={countyChoroplethData}
					countyChoroplethColorScale={(value) =>
						equipmentTypes[value]
							? equipmentTypeColors[equipmentTypes[value]]
							: "#cccccc"
					}
				>
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-[445] flex flex-col gap-2">
						{equipmentTypes.map((type) => (
							<div key={type} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: equipmentTypeColors[type] }}
								></div>
								<div>{type}</div>
							</div>
						))}
					</div>
				</InteractiveMap>
			}
		/>
	);
};

export default VotingEquipmentMap;
