import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";
import HomeView from "./views/Home";
import StateView from "./views/State";
import VotingEquipment from "./views/VotingEquipment";
import StateComparisons from "./views/StateComparison";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <Layout />,
		children: [
			{ index: true, element: <HomeView /> },
			{ path: "state/:name", element: <StateView /> },
			{ path: "voting-equipment", element: <VotingEquipment /> },
			{ path: "state-comparisons", element: <StateComparisons />},
			{ path: "*", element: <div>Not Found</div> }
		],
	},
]);
