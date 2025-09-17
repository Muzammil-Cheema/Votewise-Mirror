import axios from "axios";
import useDateReviver from "./interceptors/useDateReviver";

const api = axios.create({
	baseURL: "http://localhost:8080",
	withCredentials: false,
});

// biome-ignore lint/correctness/useHookAtTopLevel: Ignoring because this is not a React hook.
useDateReviver(api);

export default api;
