import Axios, { type AxiosRequestConfig } from "axios";
import useDateReviver from "./useDateReviver";

const axiosClient = Axios.create({
	baseURL: "http://localhost:8080",
	withCredentials: false,
	headers: {
		"Content-Type": "application/json",
	},
});

// biome-ignore lint/correctness/useHookAtTopLevel: Not a React hook.
useDateReviver(axiosClient);

export const axiosInstance = <T>(config: AxiosRequestConfig): Promise<T> => {
	return axiosClient.request<T>(config).then((response) => response.data);
};
