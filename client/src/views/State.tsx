import { useState } from "react";
import { useParams, useSearchParams } from "react-router";
import ActiveVoterChart from "../components/State/ActiveVoter/ActiveVoterChart";
import ActiveVoterChoropleth from "../components/State/ActiveVoter/ActiveVoterChoropleth";
import ActiveVoterTable from "../components/State/ActiveVoter/ActiveVoterTable";
import EquipmentTrends from "../components/State/EquipmentTrends";
import MailBallotRejectedChart from "../components/State/MailBallotRejected/MailBallotRejectedChart";
import MailBallotRejectedChoropleth from "../components/State/MailBallotRejected/MailBallotRejectedChoropleth";
import MailBallotRejectedTable from "../components/State/MailBallotRejected/MailBallotRejectedTable";
import PollbookDeletionChart from "../components/State/PollbookDeletion/PollbookDeletionChart";
import PollbookDeletionChoropleth from "../components/State/PollbookDeletion/PollbookDeletionChoropleth";
import ProvisionalBallotChart from "../components/State/ProvisionalBallot/ProvisionalBallotChart";
import ProvisionalBallotChoropleth from "../components/State/ProvisionalBallot/ProvisionalBallotChoropleth";
import ProvisionalBallotTable from "../components/State/ProvisionalBallot/ProvisionalBallotTable";
import QualityRejectedBallotChart from "../components/State/QualityRejectedBallotChart";
import VoterRegistrationChart from "../components/State/VoterRegistrationChart";
import VotingEquipmentMap from "../components/State/VotingEquipmentMap";
import VotingEquipmentTable from "../components/State/VotingEquipmentTable";
import statesMetadata from "../data/statesMetadata.json";

const StateView = () => {
	const { name } = useParams();
	const selectedState = decodeURIComponent(name || "");
	const selectedStateAbbr = (statesMetadata.states as Record<string, string>)[
		selectedState
	];
	const [searchParams] = useSearchParams();
	const tabParam = searchParams.get("tab");

	const options = {
		// GUI-20 is just a map with voting regions. Should be seen on many state pages.
		[selectedState]: [
			"Provisional Ballots", // GUI 3-5
			"Active Voters", // GUI-7
			"Voter Registration", // GUI-16
			"Pollbook Deletions", // GUI-8
			"Mail Ballots Rejected", // GUI-9
		],
		"Voting Equipment": [
			"Models", // GUI-6
			"Map", // GUI-10 (detailed states only)
			"Equipment Trends", // GUI-14
			"Quality & Rejected Ballots", // GUI-25
		],
	} as const;

	const [selectedTab, setSelectedTab] = useState(
		tabParam ?? "Provisional Ballots",
	);

	const tabContent = () => {
		switch (selectedTab) {
			case "Provisional Ballots":
				return (
					<>
						<ProvisionalBallotChoropleth
							selectedState={selectedState}
							stateAbbr={selectedStateAbbr}
							className="row-span-2"
						/>
						<ProvisionalBallotChart stateAbbr={selectedStateAbbr} />
						<ProvisionalBallotTable stateAbbr={selectedStateAbbr} />
					</>
				);
			case "Active Voters":
				return (
					<>
						<ActiveVoterChoropleth
							selectedState={selectedState}
							stateAbbr={selectedStateAbbr}
							className="row-span-2"
						/>
						<ActiveVoterChart stateAbbr={selectedStateAbbr} />
						<ActiveVoterTable stateAbbr={selectedStateAbbr} />
					</>
				);
			case "Voter Registration":
				return (
					<VoterRegistrationChart
						className="col-span-2"
						stateAbbr={selectedStateAbbr}
					/>
				);
			case "Pollbook Deletions":
				return (
					<>
						<PollbookDeletionChoropleth
							selectedState={selectedState}
							stateAbbr={selectedStateAbbr}
							className="row-span-2"
						/>
						<PollbookDeletionChart stateAbbr={selectedStateAbbr} />
						<ActiveVoterTable stateAbbr={selectedStateAbbr} />
					</>
				);
			case "Mail Ballots Rejected":
				return (
					<>
						<MailBallotRejectedChoropleth
							selectedState={selectedState}
							stateAbbr={selectedStateAbbr}
							className="row-span-2"
						/>
						<MailBallotRejectedChart stateAbbr={selectedStateAbbr} />
						<MailBallotRejectedTable stateAbbr={selectedStateAbbr} />
					</>
				);
			case "Models":
				return <VotingEquipmentTable className="row-span-2 col-span-2" />;
			case "Map":
				return (
					<VotingEquipmentMap
						className="row-span-2 col-span-2"
						selectedState={selectedState}
					/>
				);
			case "Equipment Trends":
				return (
					<EquipmentTrends
						className="row-span-2 col-span-2"
						selectedState={selectedState}
					/>
				);
			case "Quality & Rejected Ballots":
				return <QualityRejectedBallotChart className="row-span-2 col-span-2" />;
			default:
				return <div>Please select a tab.</div>;
		}
	};

	return (
		<div className="flex h-full w-full items-stretch">
			<div className="w-56 h-full bg-base-200">
				{Object.keys(options).map((option) => (
					<ul className="menu menu-md w-full" key={option}>
						<li>
							<h2 className="menu-title">{option}</h2>
							<ul>
								{options[option as keyof typeof options].map((subOption) => (
									<li key={subOption}>
										<a
											className={subOption === selectedTab ? "menu-active" : ""}
											onClick={() => setSelectedTab(subOption)}
										>
											{subOption}
										</a>
									</li>
								))}
							</ul>
						</li>
					</ul>
				))}
			</div>
			<div className="p-4 flex-1 grid grid-cols-2 gap-4 overflow-auto">
				{tabContent()}
			</div>
		</div>
	);
};

export default StateView;
