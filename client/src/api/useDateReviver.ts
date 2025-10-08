import type { AxiosInstance } from "axios";

const isoDateRegex =
	/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/;

const updateObject = (obj: unknown): unknown => {
	if (obj === null || obj === undefined) return obj;

	if (Array.isArray(obj)) return obj.map(updateObject);

	if (typeof obj === "object")
		return Object.fromEntries(
			Object.entries(obj as Record<string, unknown>).map(([k, v]) => [
				k,
				updateObject(v),
			]),
		);

	if (typeof obj === "string" && isoDateRegex.test(obj)) {
		const d = new Date(obj);
		return Number.isNaN(d.getTime()) ? obj : d;
	}

	return obj;
};

const useDateReviver = (api: AxiosInstance) => {
	api.interceptors.response.use((response) => {
		response.data = updateObject(response.data);
		return response;
	});
};

export default useDateReviver;
