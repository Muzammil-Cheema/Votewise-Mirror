/**
 * Wraps text into multiple lines based on a maximum character length per line.
 * Splits on word boundaries to maintain readability.
 *
 * @param text - The text to wrap
 * @param maxCharacters - Maximum characters per line (default: 50)
 * @returns Array of wrapped text lines
 */
export const wrapText = (text: string, maxCharacters = 50): string[] => {
	const words = text.split(" ");
	const lines: string[] = [];
	let currentLine = "";

	for (const word of words) {
		if ((currentLine + word).length > maxCharacters) {
			lines.push(currentLine.trim());
			currentLine = `${word} `;
		} else {
			currentLine += `${word} `;
		}
	}
	if (currentLine) lines.push(currentLine.trim());

	return lines;
};
