import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";
import HomeView from "./views/Home";
import StateView from "./views/State";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <Layout />,
		children: [
			{ index: true, element: <HomeView /> },
			{ path: "state/:name", element: <StateView /> },
			{ path: "*", element: <div>Not Found</div> },
		],
	},
]);
