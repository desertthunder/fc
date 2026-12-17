import { buildDrill, drillHands } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import type { KeyboardFigure } from './content';
import { CONCEPTS, findConcept } from './index';
import { isTwoHand, LEFT_HAND_WORDS, TWO_HAND_BPM } from './two-hands';

const keysDrills = (id: string) => findConcept(id)?.parts.keys?.drills ?? [];

/** The two-hand drills each concept was given, by concept. */
const GIVEN: Record<string, number> = {
	'major-scale': 3,
	'natural-minor': 1,
	'bass-clef': 1,
	'grand-staff': 1,
	'chords-in-a-key': 1,
	inversions: 1,
	'slash-chords': 2,
	'ii-v-i': 1,
	'twelve-bar-blues': 2,
	'pedal-points-and-drones': 1
};

describe('two-hand drills', () => {
	it('are on the keys parts of the concepts they were planned for', () => {
		const found = Object.fromEntries(
			CONCEPTS.flatMap((concept) => {
				const count = (concept.parts.keys?.drills ?? []).filter(isTwoHand).length;
				return count ? [[concept.id, count]] : [];
			})
		);
		expect(found).toEqual(GIVEN);
	});

	it('come after the one-hand drills, say what the left hand does, and start no faster than 72', () => {
		for (const id of Object.keys(GIVEN)) {
			const drills = keysDrills(id);
			const first = drills.findIndex(isTwoHand);
			expect(drills.slice(first).every(isTwoHand), id).toBe(true);
			for (const drill of drills.slice(first)) {
				expect(
					LEFT_HAND_WORDS.some((words) => drill.title.includes(words)),
					drill.id
				).toBe(true);
				expect(drill.bpm, drill.id).toBeLessThanOrEqual(TWO_HAND_BPM);
				expect(drill.id.split('/')[0], drill.id).toBe(drills[0].id.split('/')[0]);
			}
		}
	});

	it('build with the left hand playing, both hands but in the drill for the left hand alone', () => {
		for (const id of Object.keys(GIVEN))
			for (const drill of keysDrills(id).filter(isTwoHand)) {
				const hands = drillHands(buildDrill(drill.settings));
				expect(hands, drill.id).toEqual(drill.title.includes('left hand alone') ? ['L'] : ['L', 'R']);
			}
	});

	it('open with the staff switched on in the bass clef and grand staff drills', () => {
		expect(keysDrills('bass-clef').filter(isTwoHand)[0].staff).toBe('bass');
		expect(keysDrills('grand-staff').filter(isTwoHand)[0].staff).toBe('grand');
	});

	it('come with a keyboard figure that marks the hands', () => {
		for (const id of Object.keys(GIVEN)) {
			const figures = (findConcept(id)?.parts.keys?.sections ?? [])
				.flatMap((section) => section.blocks)
				.filter((block): block is KeyboardFigure => 'kind' in block && block.kind === 'keyboard');
			expect(
				figures.some((figure) => figure.notes.some((note) => note.hand === 'L')),
				id
			).toBe(true);
		}
	});
});
