/** biome-ignore-all lint/a11y/useValidAnchor: Needed for styling */
/** biome-ignore-all lint/a11y/noStaticElementInteractions: Needed for styling */

import { useState } from "react";
import { useParams } from "react-router";
import ProvisionalBallotChart from "../components/Visualizations/ProvisionalBallotChart";
import ProvisionalBallotChoropleth from "../components/Visualizations/ProvisionalBallotChoropleth";
import ProvisionalBallotTable from "../components/Visualizations/ProvisionalBallotTable";
import VotingEquipmentTable from "../components/Visualizations/VotingEquipmentTable";

const StateView = () => {
	const { name } = useParams();
	const selectedState = decodeURIComponent(name || "");

	const options = [
		"Provisional Ballots",
		"Voting Equipment",
		"Demographics",
		"Voting History",
	] as const;

	const [selectedIndex, setSelectedIndex] = useState(0);

	return (
		<div className="flex h-full w-full">
			<ul className="menu menu-md bg-base-300 h-full w-56">
				<li>
					<h2 className="menu-title">{selectedState}</h2>
					<ul>
						{options.map((option, index) => (
							<li key={option}>
								<a
									className={index === selectedIndex ? "menu-active" : ""}
									onClick={() => setSelectedIndex(index)}
								>
									{option}
								</a>
							</li>
						))}
					</ul>
				</li>
			</ul>

			<div className="p-4 overflow-auto flex-1">
				{selectedIndex === 0 && (
					<div
						className="flex-1 grid gap-4 
                grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
					>
						<ProvisionalBallotChart />
						<ProvisionalBallotTable />
						<ProvisionalBallotChoropleth selectedState={selectedState} />
					</div>
				)}
				{selectedIndex === 1 && <VotingEquipmentTable />}
			</div>
		</div>
	);
};

export default StateView;
