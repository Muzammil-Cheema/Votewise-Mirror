import type React from "react";

import ThemeSelector from "./ThemeSelector/ThemeSelector";

import "./Header.css";
import { Scale } from "lucide-react";

const Header: React.FC = () => {
	return (
		<div className="Header">
			<div className="logo">
				<a href="/">
					<Scale />
					VoteWise
				</a>
			</div>
			<div className="links">
				<a href="/">Home</a>
				<a href="/state-comparisons">State Comparison</a>
				<a href="/voters">Voters</a>
				<a href="/voting-trends">Voting Trends</a>
			</div>
			<div className="theme-selector">
				<ThemeSelector />
			</div>
		</div>
	);
};

export default Header;
