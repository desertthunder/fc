import type { Accidental } from './staff';

/**
 * A treble clef drawn as one stroke, with the curl around the G line at y 30 and the top line at y 0, for a staff
 * whose lines are 10 apart.
 */
export const TREBLE_CLEF =
	'M13.5 31C9.5 31.5 8 26.5 11.5 25C17 23 21 29.5 17 34C12.5 39 4 36 4 28.5C4 21 12.5 16.5 15.5 9.5C17.5 4 17 -7 14 -8.5C11 -9.5 8.5 -3 9.5 4L14.5 43.5C15 49 9.5 51.5 7 48';

/**
 * A bass clef drawn as one stroke from the dot on the F line at y 10, with the top line at y 0. Its two dots sit
 * either side of the F line at x 23, y 5 and y 15.
 */
export const BASS_CLEF = 'M4 10C3 3 9 -0.5 14 0.5C20 1.5 21 9 18.5 15C15.5 22.5 9 29 1.5 34';

/** A sharp, flat or natural drawn around `cx`, `cy`, for a staff whose lines are 10 apart. */
export const accidentalPath = (sign: Accidental, cx: number, cy: number): string => {
	if (sign === '♯')
		return `M${cx - 2} ${cy - 9}V${cy + 7}M${cx + 2} ${cy - 7}V${cy + 9}M${cx - 5} ${cy - 1.5}L${cx + 5} ${cy - 4.5}M${cx - 5} ${cy + 4.5}L${cx + 5} ${cy + 1.5}`;
	if (sign === '♭')
		return `M${cx - 3} ${cy - 12}V${cy + 4}C${cx + 6} ${cy - 1} ${cx + 4} ${cy - 7} ${cx - 3} ${cy - 2}`;
	return `M${cx - 3} ${cy - 10}V${cy + 4}L${cx + 3} ${cy + 2}M${cx + 3} ${cy + 10}V${cy - 4}L${cx - 3} ${cy - 2}`;
};
