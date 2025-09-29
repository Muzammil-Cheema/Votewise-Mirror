import { Moon, Sun } from "lucide-react";
import type React from "react";
import { useTheme } from "../../../contexts/ThemeContext";
import "./ThemeSelector.css";

const ThemeSelector: React.FC = () => {
	const { theme, setTheme } = useTheme();
	const isDarkMode = theme === "dark";

	const toggleTheme = () => setTheme(isDarkMode ? "light" : "dark");

	return (
		<button
			type="button"
			className={`toggleContainer ${theme}`}
			onClick={toggleTheme}
		>
			<div className="sunIcon">
				<Sun size={20} />
			</div>
			<div className="toggleCircle"></div>
			<div className="moonIcon ">
				<Moon size={17} />
			</div>
		</button>
	);
};

export default ThemeSelector;
