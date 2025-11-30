import { createBrowserRouter, Outlet } from "react-router-dom";
import { Header } from "./components/Header";
import { Intro } from "./components/Intro/Intro";
import { HomeView } from "./views/Home";
import { StateView } from "./views/State";
import { StateComparison } from "./views/StateComparison";
import { VotingEquipment } from "./views/VotingEquipment";

export const router = createBrowserRouter([
	{
		path: "/",
		element: (
			<>
				<Intro />
				<Header />
				<div className="flex-1 overflow-auto">
					<Outlet />
				</div>
			</>
		),
		children: [
			{ index: true, element: <HomeView /> },
			{ path: "state/:name", element: <StateView /> },
			{ path: "voting-equipment", element: <VotingEquipment /> },
			{ path: "state-comparison", element: <StateComparison /> },
			{
				path: "*",
				element: <div className="p-4 font-bold text-xl">Page not found.</div>,
			},
		],
	},
]);
