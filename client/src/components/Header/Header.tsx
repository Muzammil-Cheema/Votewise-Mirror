import { useState } from "react";
import "./Header.css";
import type { Tab } from "./Tabs";
import Tabs from "./Tabs";

const Header: React.FC = () => {
	const [activeTab, setActiveTab] = useState("home");

	const handleTabClick = (tabLabel: string) => {
		setActiveTab(tabLabel);
	};
	const tabs: Tab[] = [
		{ label: "VoteWise", onClick: () => {} },
		{
			label: "Home",
			onClick: () => {
				handleTabClick("Home");
			},
		},
		{
			label: "State Voting Equipment",
			onClick: () => {
				handleTabClick("State Voting Equipment");
			},
		},
		{
			label: "Detailed Voting Equipment",
			onClick: () => {
				handleTabClick("Detailed Voting Equipment");
			},
		},
		{
			label: "Republican v. Democrat",
			onClick: () => {
				handleTabClick("Republican v. Democrat");
			},
		},
		{
			label: "Voter Registration Changes",
			onClick: () => {
				handleTabClick("Voter Registration Changes");
			},
		},
	];
	return (
		<header className="header">
			<Tabs tabs={tabs} activeTab={activeTab} />
		</header>
	);
};

export default Header;
