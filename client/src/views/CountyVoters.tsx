import { useState } from "react";
import ActiveVoters from "../components/Visualizations/ActiveVoters";
import statesMetaData from "../data/statesMetadata.json";

// Sample counties for Indiana
const INDIANA_COUNTIES = [
	"Adams", "Allen", "Bartholomew", "Benton", "Blackford", "Boone", "Brown", "Carroll",
	"Cass", "Clark", "Clay", "Clinton", "Crawford", "Daviess", "Dearborn", "Decatur",
	"DeKalb", "Delaware", "Dubois", "Elkhart", "Fayette", "Floyd", "Fountain", "Franklin",
	"Fulton", "Gibson", "Grant", "Greene", "Hamilton", "Hancock", "Harrison", "Hendricks",
	"Henry", "Howard", "Huntington", "Jackson", "Jasper", "Jay", "Jefferson", "Jennings",
	"Johnson", "Knox", "Kosciusko", "LaGrange", "Lake", "LaPorte", "Lawrence", "Madison",
	"Marion", "Marshall", "Martin", "Miami", "Monroe", "Montgomery", "Morgan", "Newton",
	"Noble", "Ohio", "Orange", "Owen", "Parke", "Perry", "Pike", "Porter", "Posey",
	"Pulaski", "Putnam", "Randolph", "Ripley", "Rush", "St. Joseph", "Scott", "Shelby",
	"Spencer", "Starke", "Steuben", "Sullivan", "Switzerland", "Tippecanoe", "Tipton",
	"Union", "Vanderburgh", "Vermillion", "Vigo", "Wabash", "Warren", "Warrick", "Washington",
	"Wayne", "Wells", "White", "Whitley"
];

const CountyVoters = () => {
	const [selectedCounty, setSelectedCounty] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");

	const filteredCounties = INDIANA_COUNTIES.filter(county =>
		county.toLowerCase().includes(searchTerm.toLowerCase())
	);

	const unitId = selectedCounty ? `${statesMetaData.voterRegistrationState}::${selectedCounty}` : "";
	const unitName = selectedCounty ? `${selectedCounty} County, ${statesMetaData.voterRegistrationState}` : "";

	return (
		<div className="p-4 flex flex-col gap-4 h-full">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold">County Registered Voters</h1>
					<p className="text-sm text-slate-600">
						View registered voter information by county in {statesMetaData.voterRegistrationState}
					</p>
				</div>
				{selectedCounty && (
					<button
						type="button"
						className="btn btn-sm btn-ghost"
						onClick={() => setSelectedCounty(null)}
					>
						Clear Selection
					</button>
				)}
			</div>

			{!selectedCounty ? (
				<div className="flex flex-col gap-4 bg-base-200 rounded-lg p-6">
					<div className="flex flex-col gap-2">
						<label className="text-sm font-medium">Search Counties:</label>
						<input
							type="text"
							placeholder="Type to search..."
							className="input input-bordered w-full max-w-md"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>
					<div className="grid grid-cols-4 gap-2 max-h-[70vh] overflow-y-auto p-2">
						{filteredCounties.map((county) => (
							<button
								key={county}
								type="button"
								className="btn btn-outline"
								onClick={() => setSelectedCounty(county)}
							>
								{county}
							</button>
						))}
					</div>
					{filteredCounties.length === 0 && (
						<p className="text-center text-slate-500 py-8">
							No counties found matching "{searchTerm}"
						</p>
					)}
				</div>
			) : (
				<div className="flex-1 bg-base-200 rounded-lg p-6">
					<ActiveVoters unitId={unitId} unitName={unitName} />
				</div>
			)}
		</div>
	);
};

export default CountyVoters;
