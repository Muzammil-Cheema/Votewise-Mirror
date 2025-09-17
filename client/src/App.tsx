import { useCallback, useEffect, useState } from "react";

import "./App.css";
import TestApi from "./api/TestApi";

function App() {
	const [data, setData] = useState<{
		name: string;
		birthday: Date;
	} | null>(null);
	const refresh = useCallback(async () => {
		try {
			const data = await TestApi.DateTest();
			setData(data);
			console.log(data);
		} catch (err) {
			console.error(err);
		}
	}, []); // stable reference

	useEffect(() => {
		refresh();
	}, [refresh]);

	if (!data) return <div>Loading...</div>;
	return JSON.stringify(data);
}

export default App;
