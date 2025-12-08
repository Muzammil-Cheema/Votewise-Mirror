import { useGetCVAPPercentage } from "@api/votewise/state-controller/state-controller";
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
import { useParams } from "@tanstack/react-router";
import { useState } from "react";
import states from "../data/states.json";

interface Tab {
	name: string;
	component?: React.ReactNode;
	children?: Tab[];
}

export const StateView = () => {
	const { name } = useParams({ from: "/state/$name" });
	const state = decodeURIComponent(name);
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
								className="flex-1 min-w-0"
							/>
							<div className="flex-1 flex flex-col gap-4 min-w-0">
								<ProvisionalBallotChart state={state} className="h-96" />
								<ProvisionalBallotTable
									state={state}
									className="flex-1 overflow-auto"
								/>
							</div>
						</>
					),
				},
				{
					// GUI-7
					name: "Active Voters",
					component: (
						<>
							<ActiveVoterChoropleth state={state} className="flex-1 min-w-0" />
							<div className="flex-1 flex flex-col gap-4 min-w-0">
								<ActiveVoterChart state={state} className="h-96" />
								<ActiveVoterTable
									state={state}
									className="flex-1 overflow-auto"
								/>
							</div>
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
								className="flex-1 min-w-0"
							/>
							<div className="flex-1 flex flex-col gap-4 min-w-0">
								<PollbookDeletionChart state={state} className="h-96" />
								<ActiveVoterTable
									state={state}
									className="flex-1 overflow-auto"
								/>
							</div>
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
								className="flex-1 min-w-0"
							/>
							<div className="flex-1 flex flex-col gap-4 min-w-0">
								<MailBallotRejectedChart state={state} className="h-96" />
								<MailBallotRejectedTable
									state={state}
									className="flex-1 overflow-auto"
								/>
							</div>
						</>
					),
				},
			],
		},
		// {
		// 	name: "Equipment",
		// 	children: [
		// 		{
		// 			// GUI-6
		// 			name: "Models",
		// 			component: <VotingEquipmentTable className="flex-1" />,
		// 		},
		// 		{
		// 			// GUI-10
		// 			name: "Map",
		// 			component: (
		// 				<VotingEquipmentMap
		// 					className="flex-1"
		// 					state={state}
		// 				/>
		// 			),
		// 		},
		// 		{
		// 			// GUI-14
		// 			name: "Equipment Trends",
		// 			component: (
		// 				<EquipmentTrends className="flex-1" state={state} />
		// 			),
		// 		},
		// 		{
		// 			// GUI-25
		// 			name: "Quality & Rejected Ballots",
		// 			component: (
		// 				<QualityRejectedBallotChart className="flex-1" />
		// 			),
		// 		},
		// 	],
		// },
		{
			name: "Registration",
			children: [
				{
					// GUI-16
					name: "Yearly Trends",
					component: (
						<RegistrationYearlyTrendsChart className="flex-1" state={state} />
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
							<RegistrationPartyBreakdownChoropleth
								state={state}
								className="flex-1 min-w-0"
							/>
							<RegistrationPartyBreakdownTable
								state={state}
								className="flex-1 min-w-0"
							/>
						</>
					),
				},
				{
					// GUI-18
					name: "Party Dominance",
					component: (
						<RegistrationBubbleChart state={state} className="flex-1" />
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
											className={
												subTab.name === selectedTab?.name ? "menu-active" : ""
											}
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
			<div className="p-4 flex-1 flex gap-4 overflow-hidden">
				{selectedTab?.component ?? <div>Please select a tab.</div>}
			</div>
		</div>
	);
};
