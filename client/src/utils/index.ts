export function capitalizeWords(str: string) {
	return str
		.toLowerCase()
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

export function randomFloat(a: number, b: number): number {
  return Math.random() * (b - a) + a;
}

export function formatNumber(value: unknown) {return (value as number).toLocaleString()};
export function formatPercent(value: unknown) {return `${((value as number) * 100).toFixed(2)}%`};


