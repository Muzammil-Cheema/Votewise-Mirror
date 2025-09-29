import { Outlet } from "react-router-dom";
import Header from "./components/Header/Header";
import Intro from "./components/Intro/Intro";
import Release from "./components/Release/Release";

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
