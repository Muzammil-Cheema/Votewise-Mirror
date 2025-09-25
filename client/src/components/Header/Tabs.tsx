import "./tabs.css";

export type Tab = {
	label: string;
	onClick: () => void;
};

function Tabs({ tabs, activeTab }: { tabs: Tab[]; activeTab: string }) {
	return (
		<div className="tabs">
			{tabs.map((tab) => (
				<button
					key={tab.label}
					type="button"
					onClick={tab.onClick}
					className={`tab-button
            ${activeTab === tab.label ? "active" : ""}`}
				>
					{tab.label}
				</button>
			))}
		</div>
	);
}

export default Tabs;
