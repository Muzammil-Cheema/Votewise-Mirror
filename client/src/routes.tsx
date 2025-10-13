import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";
import HomeView from "./views/Home";
import StateView from "./views/State";
import StateComparisons from "./views/StateComparison";
import VotingEquipment from "./views/VotingEquipment";
import Voters from "./views/VoterRegistration";
import CountyVoters from "./views/CountyVoters";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <Layout />,
		children: [
			{ index: true, element: <HomeView /> },
			{ path: "state/:name", element: <StateView /> },
			{ path: "voting-equipment", element: <VotingEquipment /> },
			{ path: "state-comparisons", element: <StateComparisons /> },
			{ path: "voter-registration", element: <Voters /> },
			{ path: "county-voters", element: <CountyVoters /> },
			{ path: "*", element: <div>Not Found</div> },
		],
	},
]);
