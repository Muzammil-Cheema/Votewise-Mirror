import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { createBrowserRouter, RouterProvider } from "react-router";
import App from "./App.tsx";

const router = createBrowserRouter([
	{
		path: "/",
		element: <App />,
	},
	{
		path: "*",
		element: <div>Not Found</div>,
	},
]);

const root = document.querySelector("#root");
if (root)
	createRoot(root).render(
		<StrictMode>
			<RouterProvider router={router}></RouterProvider>
		</StrictMode>,
	);
