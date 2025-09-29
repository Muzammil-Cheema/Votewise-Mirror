import { Outlet } from "react-router-dom";
import Header from "./components/Header/Header";
import Release from "./components/Release/Release";
import Intro from "./components/Intro/Intro";

export default function Layout() {
	return (
		<>
			<Intro />
			<Header />
			<div className="outlet-container">
				<Outlet />
			</div>
			<Release />
		</>
	);
}
