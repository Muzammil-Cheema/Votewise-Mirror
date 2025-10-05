export const lerpColor = (a: string, b: string, amount: number) => {
	amount = Math.max(Math.min(Number(amount), 1), 0);
	if (amount === 0) return a;

	const ah = parseInt(a.replace(/#/g, ""), 16),
		ar = ah >> 16,
		ag = (ah >> 8) & 0xff,
		ab = ah & 0xff;

	const bh = parseInt(b.replace(/#/g, ""), 16),
		br = bh >> 16,
		bg = (bh >> 8) & 0xff,
		bb = bh & 0xff;

	const rr = Math.round(ar + amount * (br - ar));
	const rg = Math.round(ag + amount * (bg - ag));
	const rb = Math.round(ab + amount * (bb - ab));

	return `#${((1 << 24) + (rr << 16) + (rg << 8) + rb).toString(16).slice(1)}`;
};

export const fadeColor = (color: string, opacity: number) => {
	const normalizedOpacity = Math.max(0, Math.min(1, opacity));
	const alpha = Math.round(normalizedOpacity * 255)
		.toString(16)
		.padStart(2, "0");
	return `${color}${alpha}`;
};

export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}
