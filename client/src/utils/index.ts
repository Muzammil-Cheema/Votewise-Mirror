export function randomFloat(a: number, b: number): number {
	return Math.random() * (b - a) + a;
}

export function formatNumber(value: unknown) {
	return (value as number).toLocaleString();
}
export function formatPercent(value: unknown) {
	return `${((value as number) * 100).toFixed(2)}%`;
}
