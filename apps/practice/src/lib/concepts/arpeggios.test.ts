import { arpeggio, noteAt, pitchClass, TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { MAJOR_POSITIONS } from '../lessons/guitar-concepts';
import { arpeggioDots, arpeggios, LANDING_LINE, ONE_FOUR_FIVE } from './arpeggios';

const position = MAJOR_POSITIONS[0].position;
const words = (texts: string[]) => texts.join(' ').split(/\s+/).filter(Boolean).length;

describe('Arpeggios', () => {
	it('keeps the idea under 400 words', () => {
		const texts = arpeggios.sections.flatMap((section) =>
			section.blocks.flatMap((block) => ('text' in block ? [block.text] : []))
		);
		expect(words(texts)).toBeLessThanOrEqual(400);
	});

	it('finds every note of G, C and D inside position 1 of G major', () => {
		expect(ONE_FOUR_FIVE.map((chord) => chord.root)).toEqual([7, 0, 2]);
		for (const chord of ONE_FOUR_FIVE) {
			const found = new Set(arpeggio(position, chord).map((place) => pitchClass(place.note)));
			expect([...found].toSorted(), `${chord.root}`).toEqual([...chord.pitchClasses].toSorted());
		}
	});

	it('marks the root as a square, the third and fifth filled, and every other note of the position as an outline', () => {
		const dots = arpeggioDots(position, ONE_FOUR_FIVE[1]);
		expect(dots).toHaveLength(position.places.length);
		const roles = (role: string) =>
			dots
				.filter((dot) => dot.role === role)
				.map((dot) => pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret)))
				.toSorted((a, b) => a - b);
		expect(new Set(roles('root'))).toEqual(new Set([0]));
		expect(new Set(roles('tone'))).toEqual(new Set([4, 7]));
		expect(new Set(roles('scale'))).toEqual(new Set([2, 6, 9, 11]));
	});

	it('starts each bar of the landing line on a note of that bar’s chord and steps through the scale', () => {
		const chords = [...ONE_FOUR_FIVE, ONE_FOUR_FIVE[0]];
		LANDING_LINE.forEach((bar, b) => expect(chords[b].pitchClasses, `bar ${b + 1}`).toContain(pitchClass(bar[0])));
		const scale = new Set(position.places.map((place) => place.note));
		for (const note of LANDING_LINE.flat()) expect(scale.has(note), `${note}`).toBe(true);
	});

	it('plays each drill in whole bars, on notes of the position', () => {
		const places = new Set(position.places.map((place) => `${6 - place.string}/${place.fret}`));
		for (const drill of arpeggios.parts.guitar?.drills ?? []) {
			if (drill.settings.type !== 'tab') throw new Error(drill.id);
			const beats = drill.settings.notes.reduce(
				(sum, note) => sum + ('rest' in note ? note.rest : (note.length ?? 1)),
				0
			);
			expect(beats % 4, drill.id).toBe(0);
			for (const note of drill.settings.notes)
				if (!('rest' in note)) expect(places.has(`${note.string}/${note.fret}`), drill.id).toBe(true);
		}
		expect(arpeggios.parts.guitar?.drills).toHaveLength(4);
	});
});
