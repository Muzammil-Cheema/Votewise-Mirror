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
				>
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-445 flex flex-col gap-2">
						{choroplethScale.buckets.slice(0, -1).map((bucket) => (
							<div key={bucket.color} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: bucket.color }}
								></div>
								<div>{bucket.label} years old</div>
							</div>
						))}
					</div>
				</InteractiveMap>
			}
		/>
	);
};

export default VotingEquipmentStateChoropleth;
