import { RouterProvider } from "react-router-dom";
import { ThemeProvider } from "./contexts/darkMode";
import { router } from "./routes";

function MainApp() {
	return <RouterProvider router={router} />;
}

export default function App() {
	return (
		<ThemeProvider>
			<MainApp />
		</ThemeProvider>
	);
}
