import chroma, { type Color } from "chroma-js";
import type { JSX } from "react";

export type ChromaInput = string | number | Color;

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

interface Bucket {
	color: string;
	label: string;
	min: number;
	max: number;
}
interface ChoroplethScale {
	apply: (value: number) => string;
	buckets: Bucket[];
	legend: JSX.Element;
}
interface ChoroplethScaleOptions {
	palette: BrewerPaletteName | ChromaInput[];
	buckets?: number;
	min?: number;
	max?: number;
	showAboveMax?: boolean;
	minAdditive?: number;
	label?: (value: number) => string;
	legendLabel?: (value: string) => string;
}
export const getChoroplethScale = (
	options: ChoroplethScaleOptions,
): ChoroplethScale => {
	const {
		palette,
		buckets = 5,
		min = 0,
		max = 1,
		showAboveMax = false,
		minAdditive = 0,
		label = (value: number) => `${Math.round(value)}`,
		legendLabel = (value: string) => value,
	} = options;
	const scale = Array.isArray(palette)
		? chroma.scale(palette)
		: typeof palette === "string" && palette.startsWith("#")
			? chroma.scale(["#ffffff", palette]) // fade from white to given color if argument is a single color
			: chroma.scale(palette);
	scale.domain([min, max]);

	const bucketArray: Bucket[] = Array.from({ length: buckets }, (_, i) => {
		const bucketMin = min + (i * (max - min)) / buckets;
		const bucketMax = min + ((i + 1) * (max - min)) / buckets;
		const color = scale((bucketMin + bucketMax) / 2).hex();

		return {
			color,
			min: bucketMin,
			max: bucketMax,
			label: `${label(bucketMin + minAdditive)} - ${label(bucketMax)}`,
		};
	});

	if (showAboveMax)
		bucketArray.push({
			color: scale(max + (max - min) / buckets).hex(),
			min: max,
			max: Infinity,
			label: `> ${label(max)}`,
		});

	return {
		apply: (value: number) => scale(value).hex(),
		buckets: bucketArray,
		legend: (
			<div className="flex flex-col gap-2">
				{bucketArray.map((bucket) => (
					<div key={bucket.color} className="flex gap-2 items-center">
						<div
							className="w-4 h-4 border-2"
							style={{ backgroundColor: bucket.color }}
						></div>
						<div>{legendLabel(bucket.label)}</div>
					</div>
				))}
			</div>
		),
	};
};

export function randomFloat(min: number, max: number): number {
	return Math.random() * (max - min) + min;
}
