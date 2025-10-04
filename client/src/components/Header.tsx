import { Scale } from "lucide-react";
import { Link } from "react-router";
import ThemeSelector from "./ThemeSelector";

const Header = () => (
	<div className="bg-base-300 fixed top-0 left-0 flex items-center gap-4 w-full p-4">
		<div className="flex-1 flex items-center justify-start">
			<Link to="/" className="flex items-center gap-2">
				<Scale />
				VoteWise
			</Link>
		</div>
		<div className="flex-1 flex gap-4 justify-center">
			<Link to="/">Home</Link>
			<Link to="/voting-equipment">Voting Equipment</Link>
			<Link to="/state-comparisons">State Comparisons</Link>
			<Link to="/voters">Voters</Link>
			<Link to="/voting-trends">Voting Trends</Link>
		</div>
		<div className="flex-1 flex justify-end">
			<ThemeSelector />
		</div>
	</div>
);

export default Header;
