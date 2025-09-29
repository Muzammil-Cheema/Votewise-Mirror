import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";
import Home from "./views/Home";

export const router = createBrowserRouter([
	{
		path: "/",
		element: <Layout />,
		children: [
			{ index: true, element: <Home /> },
			{ path: "*", element: <div>Not Found</div> },
		],
	},
]);
