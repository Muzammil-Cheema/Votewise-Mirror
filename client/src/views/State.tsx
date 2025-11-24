import { useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { useGetCVAPPercentage } from "../../src/api/votewise/state-controller/state-controller";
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
import states from "../data/states.json";

const StateView = () => {
	const { name } = useParams();
	const state = decodeURIComponent(name || "");
	const fullStateName =
		states.names[state as keyof typeof states.names] ?? "Unknown State";
	const [searchParams] = useSearchParams();
	const tabParam = searchParams.get("tab");

	const cvapPercentage = useGetCVAPPercentage(state);

	const options = {
		// GUI-20 is just a map with voting regions. Should be seen on many state pages.
		[fullStateName]: [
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
						<ProvisionalBallotChoropleth state={state} className="row-span-2" />
						<ProvisionalBallotChart state={state} />
						<ProvisionalBallotTable state={state} />
					</>
				);
			case "Active Voters":
				return (
					<>
						<ActiveVoterChoropleth state={state} className="row-span-2" />
						<ActiveVoterChart state={state} />
						<ActiveVoterTable state={state} />
					</>
				);
			case "Voter Registration":
				return <VoterRegistrationChart className="col-span-2" state={state} />;
			case "Pollbook Deletions":
				return (
					<>
						<PollbookDeletionChoropleth state={state} className="row-span-2" />
						<PollbookDeletionChart state={state} />
						<ActiveVoterTable state={state} />
					</>
				);
			case "Mail Ballots Rejected":
				return (
					<>
						<MailBallotRejectedChoropleth
							state={state}
							className="row-span-2"
						/>
						<MailBallotRejectedChart state={state} />
						<MailBallotRejectedTable state={state} />
					</>
				);
			case "Models":
				return <VotingEquipmentTable className="row-span-2 col-span-2" />;
			case "Map":
				return (
					<VotingEquipmentMap className="row-span-2 col-span-2" state={state} />
				);
			case "Equipment Trends":
				return (
					<EquipmentTrends className="row-span-2 col-span-2" state={state} />
				);
			case "Quality & Rejected Ballots":
				return <QualityRejectedBallotChart className="row-span-2 col-span-2" />;
			default:
				return <div>Please select a tab.</div>;
		}
	};

	const isDetailedState = states.detailedStates.includes(state);

	return (
		<div className="flex h-full w-full items-stretch">
			<div className="w-56 h-full bg-base-200 flex flex-col">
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
				{isDetailedState && cvapPercentage.data !== undefined && (
					<div className="flex justify-between mt-auto p-4 items-center text-sm">
						<span>CVAP Voters Eligible:</span>
						<span>{Math.min(cvapPercentage.data * 100, 100).toFixed(2)}%</span>
					</div>
				)}
			</div>
			<div className="p-4 flex-1 grid grid-cols-2 gap-4 overflow-auto">
				{tabContent()}
			</div>
		</div>
	);
};

export default StateView;
