import { useParams } from "react-router";

const StateView = () => {
	const { name } = useParams();
	const decoded = decodeURIComponent(name || "");
	return <div>State: {decoded}</div>;
};

export default StateView;
