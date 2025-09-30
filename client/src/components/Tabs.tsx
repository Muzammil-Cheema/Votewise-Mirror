interface TabsProps {
	children: React.ReactElement[];
	selectedTabKey: string;
	setSelectedTabKey: React.Dispatch<React.SetStateAction<string>>;
}

const Tabs: React.FC<TabsProps> = ({
	children,
	selectedTabKey,
	setSelectedTabKey,
}) => {
	return (
		<div className="flex items-start">
			{children?.map((tab) => {
				if (!tab.key) return null;
				return (
					<button
						type="button"
						className={`p-4 font-bold cursor-pointer ${selectedTabKey === tab.key ? "border-b-white border-b-4" : ""}`}
						key={tab.key}
						onClick={() => {
							setSelectedTabKey(tab.key as string);
						}}
					>
						{tab}
					</button>
				);
			})}
		</div>
	);
};

export default Tabs;
