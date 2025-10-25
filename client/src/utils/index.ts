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
	min = 0,
	max = 1,
) => {
	const adjustedValue = max ? value / max : value;
	const normalizedValue = Math.max(0, Math.min(1, adjustedValue));

	const scale = Array.isArray(scaleName)
		? chroma.scale(scaleName)
		: typeof scaleName === "string" && scaleName.startsWith("#")
			? chroma.scale(["#ffffff", scaleName]) // fade from white to given color if argument is a single color
			: chroma.scale(scaleName);

	scale.domain([min, max]);

	return scale(normalizedValue).hex();
};

interface Bucket {
	color: string;
	label: string;
	min: number;
	max: number;
}
export const getChoroplethScale = (
	paletteName: BrewerPaletteName | ChromaInput[],
	buckets = 5,
	min = 0,
	max = 1,
	showAboveMax = false,
	minAdditive = 0,
): { apply: (value: number) => string; buckets: Bucket[] } => {
	const scale = Array.isArray(paletteName)
		? chroma.scale(paletteName)
		: typeof paletteName === "string" && paletteName.startsWith("#")
			? chroma.scale(["#ffffff", paletteName]) // fade from white to given color if argument is a single color
			: chroma.scale(paletteName);

	scale.domain([min, max]);

	const bucketArray: Bucket[] = Array.from({ length: buckets }, (_, i) => {
		const bucketMin = min + (i * (max - min)) / buckets;
		const bucketMax = min + ((i + 1) * (max - min)) / buckets;
		const color = scale((bucketMin + bucketMax) / 2).hex();

		return {
			color,
			min: bucketMin,
			max: bucketMax,
			label: `${Math.round(bucketMin + (i === 0 ? 0 : minAdditive))} - ${Math.round(bucketMax)}`,
		};
	});

	if (showAboveMax)
		bucketArray.push({
			color: scale(max + (max - min) / buckets).hex(),
			min: max,
			max: Infinity,
			label: `> ${Math.round(max)}`,
		});

	return {
		apply: (value: number) => scale(value).hex(),
		buckets: bucketArray,
	};
};

export function randomFloat(min: number, max: number): number {
	return Math.random() * (max - min) + min;
}
