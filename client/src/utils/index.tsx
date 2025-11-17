export function randomFloat(min: number, max: number): number {
	return Math.random() * (max - min) + min;
}

export function formatNumber(value: unknown): string {
	return (value as number).toLocaleString();
}

export function formatPercent(value: unknown): string {
	return `${((value as number) * 100).toFixed(2)}%`;
}
