export * from "./wrapText";

export function randomFloat(min: number, max: number): number {
	return Math.random() * (max - min) + min;
}

export function formatNumber(value: unknown): string {
	return (value as number).toLocaleString();
}

export function formatPercent(value: unknown): string {
	return `${((value as number) * 100).toFixed(2)}%`;
}

// if every item is null, return null. Otherwise, return the reduced value.
export function reduceIgnoringNulls<T, R>(
	array: (T | null | undefined)[] | null | undefined,
	reducer: (acc: R, val: T) => R,
	initialValue: R,
): R | null {
	if (!array) return null;

	let acc = initialValue;
	let found = false;

	for (const item of array) {
		if (item !== null && item !== undefined) {
			acc = reducer(acc, item);
			found = true;
		}
	}

	return found ? acc : null;
}
