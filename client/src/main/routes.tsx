import { createBrowserRouter } from "react-router-dom";
import HomeBody from "../components/bodies/homeBody";
import Layout from "./layout";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <Layout />,
		children: [
			{ index: true, element: <HomeBody /> },
			{ path: "*", element: <div>Not Found</div> },
		],
	},
]);
