import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import {
	BarElement,
	BubbleController,
	CategoryScale,
	Chart as ChartJS,
	Legend,
	LinearScale,
	LineElement,
	LogarithmicScale,
	PointElement,
	Title,
	Tooltip,
} from "chart.js";
import { queryClient } from "./api/queryClient";
import { GeoJSONProvider } from "./contexts/GeoJSONContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { router } from "./routes";

ChartJS.register(
	// Scales
	CategoryScale,
	LinearScale,
	LogarithmicScale,

	// Controllers
	BubbleController,

	// Elements
	BarElement,
	LineElement,
	PointElement,

	// Plugins
	Title,
	Tooltip,
	Legend,
);

const root = document.querySelector("#root");
if (root) {
	createRoot(root).render(
		<StrictMode>
			<QueryClientProvider client={queryClient}>
				<GeoJSONProvider>
					<ThemeProvider>
						<RouterProvider router={router} />
					</ThemeProvider>
				</GeoJSONProvider>
			</QueryClientProvider>
		</StrictMode>,
	);
}
