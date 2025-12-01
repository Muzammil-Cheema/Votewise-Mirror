import { useGetCVAPPercentage } from "@api/votewise/state-controller/state-controller";
import { EquipmentTrends } from "@components/State/Equipment/EquipmentTrends";
import { QualityRejectedBallotChart } from "@components/State/Equipment/QualityRejectedBallotChart";
import { VotingEquipmentMap } from "@components/State/Equipment/VotingEquipmentMap";
import { VotingEquipmentTable } from "@components/State/Equipment/VotingEquipmentTable";
import { RegistrationBubbleChart } from "@components/State/Registration/RegistrationBubbleChart";
import { RegistrationPartyBreakdownChoropleth } from "@components/State/Registration/RegistrationPartyBreakdownChoropleth";
import { RegistrationPartyBreakdownTable } from "@components/State/Registration/RegistrationPartyBreakdownTable";
import { RegistrationVoters } from "@components/State/Registration/RegistrationVoters";
import { RegistrationYearlyTrendsChart } from "@components/State/Registration/RegistrationYearlyTrendsChart";
import { ActiveVoterChart } from "@components/State/Summary/ActiveVoter/ActiveVoterChart";
import { ActiveVoterChoropleth } from "@components/State/Summary/ActiveVoter/ActiveVoterChoropleth";
import { ActiveVoterTable } from "@components/State/Summary/ActiveVoter/ActiveVoterTable";
import { MailBallotRejectedChart } from "@components/State/Summary/MailBallotRejected/MailBallotRejectedChart";
import { MailBallotRejectedChoropleth } from "@components/State/Summary/MailBallotRejected/MailBallotRejectedChoropleth";
import { MailBallotRejectedTable } from "@components/State/Summary/MailBallotRejected/MailBallotRejectedTable";
import { PollbookDeletionChart } from "@components/State/Summary/PollbookDeletion/PollbookDeletionChart";
import { PollbookDeletionChoropleth } from "@components/State/Summary/PollbookDeletion/PollbookDeletionChoropleth";
import { ProvisionalBallotChart } from "@components/State/Summary/ProvisionalBallot/ProvisionalBallotChart";
import { ProvisionalBallotChoropleth } from "@components/State/Summary/ProvisionalBallot/ProvisionalBallotChoropleth";
import { ProvisionalBallotTable } from "@components/State/Summary/ProvisionalBallot/ProvisionalBallotTable";
import { useState } from "react";
import { useParams } from "react-router";
import states from "../data/states.json";

interface Tab {
	name: string;
	component?: React.ReactNode;
	children?: Tab[];
}

export const StateView = () => {
	const { name } = useParams();
	const state = decodeURIComponent(name || "");
	const fullStateName =
		states.names[state as keyof typeof states.names] ?? "Unknown State";

	const cvapPercentage = useGetCVAPPercentage(state);

	const options: Tab[] = [
		{
			name: "Summary",
			children: [
				{
					// GUI 3-5
					name: "Provisional Ballots",
					component: (
						<>
							<ProvisionalBallotChoropleth
								state={state}
								className="row-span-2"
							/>
							<ProvisionalBallotChart state={state} />
							<ProvisionalBallotTable state={state} />
						</>
					),
				},
				{
					// GUI-7
					name: "Active Voters",
					component: (
						<>
							<ActiveVoterChoropleth state={state} className="row-span-2" />
							<ActiveVoterChart state={state} />
							<ActiveVoterTable state={state} />
						</>
					),
				},
				{
					// GUI-8
					name: "Pollbook Deletions",
					component: (
						<>
							<PollbookDeletionChoropleth
								state={state}
								className="row-span-2"
							/>
							<PollbookDeletionChart state={state} />
							<ActiveVoterTable state={state} />
						</>
					),
				},
				{
					// GUI-9
					name: "Mail Ballots Rejected",
					component: (
						<>
							<MailBallotRejectedChoropleth
								state={state}
								className="row-span-2"
							/>
							<MailBallotRejectedChart state={state} />
							<MailBallotRejectedTable state={state} />
						</>
					),
				},
			],
		},
		{
			name: "Equipment",
			children: [
				{
					// GUI-6
					name: "Models",
					component: <VotingEquipmentTable className="row-span-2 col-span-2" />,
				},
				{
					// GUI-10
					name: "Map",
					component: (
						<VotingEquipmentMap
							className="row-span-2 col-span-2"
							state={state}
						/>
					),
				},
				{
					// GUI-14
					name: "Equipment Trends",
					component: (
						<EquipmentTrends className="row-span-2 col-span-2" state={state} />
					),
				},
				{
					// GUI-25
					name: "Quality & Rejected Ballots",
					component: (
						<QualityRejectedBallotChart className="row-span-2 col-span-2" />
					),
				},
			],
		},
		{
			name: "Registration",
			children: [
				{
					// GUI-16
					name: "Yearly Trends",
					component: (
						<RegistrationYearlyTrendsChart
							className="col-span-2"
							state={state}
						/>
					),
				},
			],
		},
	];

	if (states.voterRegistration.includes(state)) {
		options
			.find((x) => x.name === "Registration")
			?.children?.push(
				{
					// GUI-17
					name: "Party Breakdown",
					component: (
						<>
							<RegistrationPartyBreakdownChoropleth state={state} />
							<RegistrationPartyBreakdownTable state={state} />
						</>
					),
				},
				{
					// GUI-18
					name: "Party Dominance",
					component: (
						<RegistrationBubbleChart
							state={state}
							className="row-span-2 col-span-2"
						/>
					),
				},
				{
					// GUI-19
					name: "Voters",
					component: <RegistrationVoters state={state} />,
				},
			);
	}

	const [selectedTab, setSelectedTab] = useState<Tab | null>(
		options[0].children?.[0] ?? null,
	);

	const isDetailedState = states.detailed.includes(state);

	return (
		<div className="flex h-full w-full items-stretch">
			<div className="w-56 h-full bg-base-200 flex flex-col">
				<h1 className="pt-4 text-center font-bold text-xl">{fullStateName}</h1>
				{options.map((tab) => (
					<ul className="menu menu-md w-full" key={tab.name}>
						<li>
							<h2 className="menu-title">{tab.name}</h2>
							<ul>
								{tab.children?.map((subTab) => (
									<li key={subTab.name}>
										<a
											className={subTab === selectedTab ? "menu-active" : ""}
											onClick={() => setSelectedTab(subTab)}
										>
											{subTab.name}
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
				{selectedTab?.component ?? <div>Please select a tab.</div>}
			</div>
		</div>
	);
};
