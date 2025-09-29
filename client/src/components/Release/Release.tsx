import pkg from "../../../package.json";
import "./Release.css";

const Release: React.FC = () => (
	<span className="Release">Pre Beta - Version {pkg.version}</span>
);

export default Release;
