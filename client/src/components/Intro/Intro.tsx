import type React from "react";
import { useEffect, useState } from "react";
import { useDarkMode } from "../../contexts/darkMode";
import "./Intro.css";
import { Flame, HandFist, Scale } from "lucide-react";

const Intro: React.FC = () => {
	const { isDarkMode } = useDarkMode();
	const isMobile = window.innerWidth <= 768;
	const [isVisible, setIsVisible] = useState(true);

	useEffect(() => {
		const timer = setTimeout(() => {
			setIsVisible(false);
		}, 4300); // Total animation time: 1.8s delay + 1s animation + 1.5s display time

		return () => clearTimeout(timer);
	}, []);

	if (!isVisible) return null;

	return (
		<div
			className={`intro-container ${isDarkMode ? "dark" : "light"} fade-out`}
		>
			<div className={`glass-wrapper ${isMobile ? "mobile" : ""}`}>
				<HandFist className="glass HandFist" />
				<Flame className="glass Flame" />
				<Scale className="glass Scale" />
			</div>

			<div className={`logo ${isMobile ? "mobile" : ""}`}>VoteWise</div>
		</div>
	);
};

export default Intro;
