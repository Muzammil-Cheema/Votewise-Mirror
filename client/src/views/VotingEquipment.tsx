import InteractiveMap from "../components/MapExplorer/InteractiveMap";
import VotingEquipmentStateTable from "../components/VotingEquipment/VotingEquipmentStateTable";
import { fadeColor } from "../utils";

const buckets = 11;
const shades = Array.from({ length: buckets }, (_, i) => i / (buckets - 1));
const fakeData = Array.from(
	{ length: 50 },
	(_, i) => `0400000US${String(i + 1).padStart(2, "0")}`,
).reduce<Record<string, number>>((acc, fips) => {
	acc[fips] = shades[Math.floor(Math.random() * shades.length)];
	return acc;
}, {});

const VotingEquipment = () => (
	<div className="h-full w-full grid gap-4 p-4 grid-cols-1 md:grid-cols-2 overflow-auto">
		<div className="card bg-base-200 shadow-sm">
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
		</div>
		<VotingEquipmentStateTable />
	</div>
);

export default VotingEquipment;
