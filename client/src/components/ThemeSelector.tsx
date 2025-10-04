import { Moon, Sun } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const ThemeSelector = () => {
	const { theme, setTheme } = useTheme();
	const isDarkMode = theme === "dark";

	return (
		<label className="toggle text-base-content">
			<input
				type="checkbox"
				checked={isDarkMode}
				onChange={() => setTheme(isDarkMode ? "light" : "dark")}
			/>
			<Sun className="w-full" />
			<Moon className="w-full" />
		</label>
	);
};

export default ThemeSelector;
