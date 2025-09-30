import pkg from "../../package.json";

const Release: React.FC = () => (
	<span className="fixed p-4 left-0 bottom-0">
		Pre Beta - Version {pkg.version}
	</span>
);

export default Release;
