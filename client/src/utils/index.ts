import chroma, { type Color } from "chroma-js";

// define acceptable scale inputs
export type ChromaInput = string | number | Color;

// optional: define your supported Brewer palette names
export type BrewerPaletteName =
	| "OrRd"
	| "PuBu"
	| "BuPu"
	| "Oranges"
	| "BuGn"
	| "YlOrBr"
	| "YlGn"
	| "Reds"
	| "RdPu"
	| "Greens"
	| "YlGnBu"
	| "Purples"
	| "GnBu"
	| "Greys"
	| "YlOrRd"
	| "PuRd"
	| "Blues"
	| "PuBuGn"
	| "Viridis"
	| "Spectral"
	| "RdYlGn"
	| "RdBu"
	| "PiYG"
	| "PRGn"
	| "RdYlBu"
	| "BrBG"
	| "RdGy"
	| "PuOr"
	| "Set2"
	| "Accent"
	| "Set1"
	| "Set3"
	| "Dark2"
	| "Paired"
	| "Pastel2"
	| "Pastel1";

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

export function capitalizeWords(str: string) {
	return str
		.toLowerCase()
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export function formatNumber(value: unknown) {return (value as number).toLocaleString()};
export function formatPercent(value: unknown) {return `${((value as number) * 100).toFixed(2)}%`};


