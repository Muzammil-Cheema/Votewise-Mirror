import chroma, { type Color } from "chroma-js";

// define acceptable scale inputs
export type ChromaInput = string | number | Color;

// optional: define your supported Brewer palette names
export type BrewerPaletteName = "YlOrRd" | "YlGnBu" | "RdYlBu" | "Viridis";

export const fadeColor = (
	scaleName: BrewerPaletteName | ChromaInput[],
	value: number,
) => {
	const normalizedValue = Math.max(0, Math.min(1, value));

	const scale = Array.isArray(scaleName)
		? chroma.scale(scaleName)
		: typeof scaleName === "string" && scaleName.startsWith("#")
		? chroma.scale(["#ffffff", scaleName]) // fade from white to given color if argument is a single color
		: chroma.scale(scaleName);	
	
	return scale(normalizedValue).hex();
};

export function randomFloat(min: number, max: number): number {
	return Math.random() * (max - min) + min;
}
