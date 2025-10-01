/** biome-ignore-all lint/a11y/useValidAnchor: Needed for styling */
/** biome-ignore-all lint/a11y/noStaticElementInteractions: Needed for styling */

import { useState } from "react";
import { useParams } from "react-router";
import InteractiveMap from "../components/MapExplorer/InteractiveMap";
import ProvisionalBallotChart from "../components/Visualizations/ProvisionalBallotChart";
import ProvisionalBallotTable from "../components/Visualizations/ProvisionalBallotTable";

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
			<div
				className="flex-1 grid gap-4 p-4 overflow-auto 
                grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
			>
				{selectedIndex === 0 && (
					<>
						<ProvisionalBallotChart />
						<ProvisionalBallotTable />
						<InteractiveMap
							selectedCounty={null}
							selectedState={selectedState}
						/>
					</>
				)}
			</div>
		</div>
	);
};

export default StateView;
