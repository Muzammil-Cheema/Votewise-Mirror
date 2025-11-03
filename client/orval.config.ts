export default {
	votewise: {
		input: "http://localhost:8080/v3/api-docs",
		output: {
			mode: "tags-split",
			target: "./src/api/votewise",
			client: "react-query",
			override: {
				mutator: { path: "./src/api/axiosInstance.ts", name: "axiosInstance" },
			},
		},
		hooks: {
			afterAllFilesWrite: "npx biome check src/api --write",
		},
	},
};
