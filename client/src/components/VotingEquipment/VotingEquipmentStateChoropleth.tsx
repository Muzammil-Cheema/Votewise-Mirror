import { getChoroplethScale } from "../../utils";
import Card from "../Card";
import InteractiveMap from "../InteractiveMap";

const fakeData = Array.from(
	{ length: 50 },
	(_, i) => `0400000US${String(i + 1).padStart(2, "0")}`,
).reduce<Record<string, number>>((acc, fips) => {
	acc[fips] = Math.random();
	return acc;
}, {});

interface VotingEquipmentStateChoroplethProps {
	className?: string;
}

const VotingEquipmentStateChoropleth = ({
	className = "",
}: VotingEquipmentStateChoroplethProps) => {
	const choroplethScale = getChoroplethScale({
		palette: "Purples",
		buckets: 6,
		max: 1,
		label: (num) => `${Math.round(num)}`,
		legendLabel: (num) => `${num} years old`,
	});

	return (
		<Card
			className={className}
			feature={
				<InteractiveMap
					className="card shadow-sm"
					selectedState={null}
					selectedCounty={null}
					stateChoroplethColorScale={choroplethScale.apply}
					stateChoroplethData={fakeData}
					legend={choroplethScale.legend}
				/>
			}
		/>
	);
};

export default VotingEquipmentStateChoropleth;
