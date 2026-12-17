import type { Accidental } from './staff';

/** A clef from the Game Icons set, in its 512 by 512 box, and how it sits on a staff whose lines are 10 apart. */
export type ClefGlyph = {
	d: string;
	scale: number;
	/** The middle of the glyph across, in its own units. */
	x: number;
	/** The height in the glyph of the line the clef names: the G line through the curl, or the F line through the dot. */
	y: number;
};

/** `game-icons:g-clef` by GameIcons, CC BY 3.0. A test checks it against `@iconify-json/game-icons`. */
export const G_CLEF: ClefGlyph = {
	d: 'm238.75 138.492l18.147-18.829c.898-21.472 9.107-59.37 26.166-60.771c6.994.097 14.566 5.833 15.742 16.021c3.25 28.145-11.833 40.563-29.072 57.372l-31.408 32.586l-.037-.038c-28.467 31.447-65.355 70.37-69.772 106.973c-5.588 53.77 31.264 108.42 87.149 105.693l-3.178-18.066c-37.522-4.905-69.771-43.77-56.711-81.312c23.275-60.413 75.664-92.822 116.333-148.022c11.474-15.574 14.575-46.945 11.815-63.128c-2.76-16.184-14.345-43.066-32.059-45.017c-34.714-4.59-60.724 62.476-53.114 116.538zm25.667 75.896l-15.508 15.248c.542 2.775 1.166 6.185 2.088 12.14c-34.017 21.505-36.576 66.707-12.186 90.96c5.177 5.31 15.165-2.767 10.104-8.674c-10.971-19.786-12.097-44.028 5.742-57.137c8.78 50.539 24.627 117.16 30.164 170.895c.364 3.535-6.593 10.614-9.973 11.396c0-22.091-17.908-40-40-40c-22.09 0-40 17.909-40 40c.017 20.193 15.266 36.007 35.123 39.668c42.008 7.745 78.659-17.935 72.76-53.16c-8.793-59.062-21.986-121.007-30.857-175.32c12.066-1.253 28.875 5.169 36.428 12.847c8.575 9.297 12.95 22.35 11.982 32.787c-.924 9.96-7.425 20.992-17.06 30.381l3.662 20.776c17.346-12.583 35.117-30.185 36.94-49.844c1.518-16.352-5.01-40.324-18.08-52.273c-16.885-15.437-38.313-18.553-57.349-16.612c-2.004-13.065-3.018-18.039-3.98-24.078',
	scale: 0.141,
	x: 256,
	y: 296
};

/** `game-icons:f-clef` by GameIcons, CC BY 3.0. Its two dots sit 64 units either side of the F line. */
export const F_CLEF: ClefGlyph = {
	d: 'M204.504 23.109c-66.649.146-106.53 38.463-117.59 77.154c-11.06 38.692 3.301 76.266 17.495 97.608l.37-.247a64 64 0 0 0 51.755 26.485a64 64 0 0 0 64-64a64 64 0 0 0-64-64a64 64 0 0 0-49.717 23.777c.595-6.139 1.676-12.251 3.363-18.152c9.337-32.665 33.605-60.427 94.383-60.625c59.958-.195 94.302 63.78 92.652 152.82c-1.487 80.241-11.975 128.266-60.033 171.305s-107.95 78.339-179.906 106.484c-13.016 5.091-1.171 19.747 6.515 16.781c72.712-28.054 144.82-53.25 195.828-98.931s96.234-86.259 96.811-197.293c.506-97.408-44.5-169.401-151.926-169.166m224.03 41a32 32 0 0 0-32 32a32 32 0 0 0 32 32a32 32 0 0 0 32-32a32 32 0 0 0-32-32m0 128a32 32 0 0 0-32 32a32 32 0 0 0 32 32a32 32 0 0 0 32-32a32 32 0 0 0-32-32',
	scale: 5 / 64,
	x: 256,
	y: 160.1
};

/** Places a clef with its middle at `cx` and the line it names at `lineY`. */
export const clefTransform = (glyph: ClefGlyph, cx: number, lineY: number): string =>
	`translate(${cx - glyph.x * glyph.scale} ${lineY - glyph.y * glyph.scale}) scale(${glyph.scale})`;

/** A sharp, flat or natural drawn around `cx`, `cy`, for a staff whose lines are 10 apart. */
export const accidentalPath = (sign: Accidental, cx: number, cy: number): string => {
	if (sign === '♯')
		return `M${cx - 2} ${cy - 9}V${cy + 7}M${cx + 2} ${cy - 7}V${cy + 9}M${cx - 5} ${cy - 1.5}L${cx + 5} ${cy - 4.5}M${cx - 5} ${cy + 4.5}L${cx + 5} ${cy + 1.5}`;
	if (sign === '♭')
		return `M${cx - 3} ${cy - 12}V${cy + 4}C${cx + 6} ${cy - 1} ${cx + 4} ${cy - 7} ${cx - 3} ${cy - 2}`;
	return `M${cx - 3} ${cy - 10}V${cy + 4}L${cx + 3} ${cy + 2}M${cx + 3} ${cy + 10}V${cy - 4}L${cx - 3} ${cy - 2}`;
};
