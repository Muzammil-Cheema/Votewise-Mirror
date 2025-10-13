import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";
import HomeView from "./views/Home";
import StateView from "./views/State";
import StateComparisons from "./views/StateComparison";
import Voters from "./views/VoterRegistration";
import VotingEquipment from "./views/VotingEquipment";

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
			{ path: "*", element: <div>Not Found</div> },
		],
	},
]);
