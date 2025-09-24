import "./tabs.css"

export type Tab = {
  label: string;
  onClick: () => void;
}

function Tabs({ tabs, activeTab }: {tabs: Tab[], activeTab: string}) {
  return (
    <div className="tabsRow">
      {tabs.map((tab, i) => (
        <button
          key={i}
          onClick={tab.onClick}
          className={`tabButton
            ${
              activeTab === tab.label
                ? "tabActive"
                : "tabInactive"
            }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}


export default Tabs;
