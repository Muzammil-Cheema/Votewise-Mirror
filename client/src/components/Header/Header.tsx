import type React from "react";

import ThemeSelector from "./ThemeSelector/ThemeSelector";

import "./Header.css";
import { Scale } from "lucide-react";
import { Link } from "react-router";

const Header: React.FC = () => {
	return (
		<div className="Header">
			<div className="logo">
				<Link to="/">
					<Scale />
					VoteWise
				</Link>
			</div>
			<div className="links">
				<Link to="/">Home</Link>
				<Link to="/state-comparisons">State Comparisons</Link>
				<Link to="/voters">Voters</Link>
				<Link to="/voting-trends">Voting Trends</Link>
			</div>
			<div className="theme-selector">
				<ThemeSelector />
			</div>
		</div>
	);
};

export default Header;
