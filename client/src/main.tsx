import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import App from "./main/VoteWise.tsx";

const root = document.querySelector("#root");

if (root)
	createRoot(root).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
