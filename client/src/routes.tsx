import {
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
} from "@tanstack/react-router";
import { Header } from "./components/Header";
import { Intro } from "./components/Intro/Intro";
import { HomeView } from "./views/Home";
import { StateView } from "./views/State";
import { StateComparison } from "./views/StateComparison";
import { VotingEquipment } from "./views/VotingEquipment";

const rootRoute = createRootRoute({
	component: () => (
		<>
			<Intro />
			<Header />
			<div className="flex-1 overflow-auto">
				<Outlet />
			</div>
		</>
	),
});

const routeTree = rootRoute.addChildren([
	createRoute({
		getParentRoute: () => rootRoute,
		path: "/",
		component: HomeView,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: "/state/$name",
		component: StateView,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: "/voting-equipment",
		component: VotingEquipment,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: "/state-comparison",
		component: StateComparison,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: "*",
		component: () => (
			<div className="p-4 font-bold text-xl">Page not found.</div>
		),
	}),
]);

export const router = createRouter({ routeTree });
