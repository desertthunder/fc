import { describe, expect, it } from 'vitest';
import { diatonicChord, PROGRESSIONS } from './chords';
import { pitchClass } from './notes';
import { voiceChord } from './voicing';

const c = diatonicChord(0, 'major', 0);
const f = diatonicChord(0, 'major', 3);
const g = diatonicChord(0, 'major', 4);

describe('voiceChord', () => {
	it('gives root position from the C below middle C', () => {
		expect(voiceChord(c, null, 'root')).toEqual([48, 52, 55]);
		expect(voiceChord(g, [48, 52, 55], 'root')).toEqual([55, 59, 62]);
	});

	it('starts in root position when there is no previous chord', () => {
		expect(voiceChord(c)).toEqual([48, 52, 55]);
	});

	it('picks the inversion closest to the previous chord', () => {
		expect(voiceChord(f, [48, 52, 55])).toEqual([48, 53, 57]);
		expect(voiceChord(g, [48, 52, 55])).toEqual([47, 50, 55]);
	});

	it('falls back to root position when the previous chord has a different number of notes', () => {
		expect(voiceChord(diatonicChord(0, 'major', 4, true), [48, 52, 55])).toEqual([55, 59, 62, 65]);
	});

	it('keeps the chord tones, in rising order and in range, through every progression and key', () => {
		for (let key = 0; key < 12; key++) {
			for (const steps of Object.values(PROGRESSIONS)) {
				let previous: number[] | null = null;
				for (const degree of [...steps, ...steps]) {
					const chord = diatonicChord(key, 'major', degree, true);
					const voicing = voiceChord(chord, previous);
					expect(voicing.map(pitchClass).sort()).toEqual([...chord.pitchClasses].sort());
					expect([...voicing].sort((a, b) => a - b)).toEqual(voicing);
					if (previous) {
						expect(voicing[0]).toBeGreaterThanOrEqual(45);
						expect(voicing.at(-1)).toBeLessThanOrEqual(79);
					}
					previous = voicing;
				}
			}
		}
	});

	it('never moves further than root position would', () => {
		const previous = [48, 52, 55];
		const distance = (notes: number[]) => notes.reduce((sum, note, i) => sum + Math.abs(note - previous[i]), 0);
		for (let degree = 0; degree < 7; degree++) {
			const chord = diatonicChord(0, 'major', degree);
			expect(distance(voiceChord(chord, previous))).toBeLessThanOrEqual(distance(voiceChord(chord, null, 'root')));
		}
	});
});
