import { fadeColor } from "../../utils";
import Card from "../Card";
import InteractiveMap from "../MapExplorer/InteractiveMap";

const buckets = 11;
const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));
const fakeData = Array.from(
	{ length: 50 },
	(_, i) => `0400000US${String(i + 1).padStart(2, "0")}`,
).reduce<Record<string, number>>((acc, fips) => {
	acc[fips] = shades[Math.floor(Math.random() * shades.length)];
	return acc;
}, {});

interface VotingEquipmentStateChoroplethProps {
	className?: string;
}

const VotingEquipmentStateChoropleth = ({
	className = "",
}: VotingEquipmentStateChoroplethProps) => {
	return (
		<Card
			className={className}
			feature={
				<InteractiveMap
					className="card shadow-sm"
					selectedState={null}
					selectedCounty={null}
					stateChoroplethColorScale={(value) =>
						fadeColor("Purples", Math.round(value * buckets) / buckets)
					}
					stateChoroplethData={fakeData}
				>
					<div className="card shadow-sm absolute bottom-4 right-4 bg-base-200 p-2 rounded z-[445] flex flex-col gap-2">
						{shades.slice(0, -1).map((shade, i) => (
							<div key={shade} className="flex gap-2 items-center">
								<div
									className="w-4 h-4 border-2"
									style={{ backgroundColor: fadeColor("Purples", shade) }}
								></div>
								<div>
									{i}-{i + 1} years old
								</div>
							</div>
						))}
						<div className="flex gap-2 items-center">
							<div
								className="w-4 h-4 border-2"
								style={{
									backgroundColor: fadeColor(
										"Purples",
										shades[shades.length - 1],
									),
								}}
							></div>
							<div>&gt;{shades.length - 1} years old</div>
						</div>
					</div>
				</InteractiveMap>
			}
		/>
	);
};

export default VotingEquipmentStateChoropleth;
