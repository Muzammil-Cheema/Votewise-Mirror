import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, Outlet, RouterProvider } from "react-router";
import Header from "./components/Header/Header";
import Home from "./views/Home";

const Layout = () => (
	<div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
		<Header />
		<div style={{ flex: 1, overflow: "auto" }}>
			<Outlet />
		</div>
	</div>
);

const router = createBrowserRouter([
	{
		path: "/",
		element: <Layout />,
		children: [
			{
				index: true,
				element: <Home />,
			},
			{
				path: "*",
				element: <div>Not Found</div>,
			},
		],
	},
]);

const root = document.querySelector("#root");

if (root)
	createRoot(root).render(
		<StrictMode>
			<RouterProvider router={router} />
		</StrictMode>,
	);
