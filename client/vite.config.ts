import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			"@utils": path.resolve(__dirname, "./src/utils"),
			"@components": path.resolve(__dirname, "./src/components"),
			"@views": path.resolve(__dirname, "./src/views"),
			"@api": path.resolve(__dirname, "./src/api"),
		},
	},
});
