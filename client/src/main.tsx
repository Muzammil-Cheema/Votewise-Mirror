import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
	BarElement,
	BubbleController,
	CategoryScale,
	Chart as ChartJS,
	Legend,
	LinearScale,
	LineElement,
	PointElement,
	Title,
	Tooltip,
} from "chart.js";
import { RouterProvider } from "react-router-dom";
import { GeoJSONProvider } from "./contexts/GeoJSONContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { router } from "./routes";

ChartJS.register(
	// Scales
	CategoryScale,
	LinearScale,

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
			<GeoJSONProvider>
				<ThemeProvider>
					<RouterProvider router={router} />
				</ThemeProvider>
			</GeoJSONProvider>
		</StrictMode>,
	);
}
