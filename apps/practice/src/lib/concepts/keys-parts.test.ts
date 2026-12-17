import { buildDrill } from '@fc/drills';
import { parseChordSymbol } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { figuresOf } from '../figures';
import { guitarChordShape } from '../guitar';
import type { ChordsFigure, KeyboardFigure } from './content';
import { findConcept } from './index';
import { SEVENTH_CHORD_SHAPES } from './guitar-concepts';
import { TRIADS_KEYS } from './keys-parts';
import { isTwoHand } from './two-hands';

const KEYS_PARTS = ['note-names', 'intervals', 'triads', 'inversions'];

const conceptOf = (id: string) => findConcept(id)!;

describe('keys parts of note names, intervals, triads and inversions', () => {
	it('gives each concept a keys part and a guitar part', () => {
		for (const id of [...KEYS_PARTS, 'seventh-chords'])
			expect(Object.keys(conceptOf(id).parts).toSorted(), id).toEqual(['guitar', 'keys']);
	});

	it('draws at least one keyboard and plays at least one example in each keys part', () => {
		for (const id of KEYS_PARTS) {
			const figures = conceptOf(id).parts.keys!.sections.flatMap(figuresOf);
			expect(
				figures.some((figure) => figure.kind === 'keyboard'),
				id
			).toBe(true);
			expect(
				figures.some((figure) => figure.kind === 'example'),
				id
			).toBe(true);
		}
	});

	it('gives each keys part drills played on keys', () => {
		for (const id of KEYS_PARTS) {
			const drills = conceptOf(id).parts.keys!.drills;
			expect(drills.length, id).toBeGreaterThan(0);
			for (const drill of drills) expect(drill.instrument, drill.id).toBe('keys');
		}
	});

	it('puts the third of each triad figure three or four keys above its root, and the fifth seven', () => {
		const keyboards = TRIADS_KEYS.sections
			.flatMap(figuresOf)
			.filter((figure): figure is KeyboardFigure => figure.kind === 'keyboard');
		expect(keyboards.length).toBeGreaterThan(0);
		for (const { notes, caption } of keyboards) {
			const root = notes.find((note) => note.root)!.midi;
			expect([3, 4], caption).toContain(notes.find((note) => note.says === 'the third')!.midi - root);
			expect(notes.find((note) => note.says === 'the fifth')!.midi - root, caption).toBe(7);
		}
	});

	it('plays the triads drills in root position, and the inversions drills on the closest notes', () => {
		for (const drill of conceptOf('triads').parts.keys!.drills)
			for (const event of buildDrill(drill.settings).events)
				expect(event.midi[0] % 12, drill.id).toBe(event.chord!.root);
		for (const drill of conceptOf('inversions').parts.keys!.drills.filter((drill) => !isTwoHand(drill)))
			expect(
				buildDrill(drill.settings).events.some((event) => event.midi[0] % 12 !== event.chord!.root),
				drill.id
			).toBe(true);
	});
});

describe('the guitar part of seventh chords', () => {
	const diagrams = SEVENTH_CHORD_SHAPES.sections
		.flatMap(figuresOf)
		.filter((figure): figure is ChordsFigure => figure.kind === 'chords')
		.flatMap((figure) => figure.chords);

	it('draws every chord its drills play, as the player holds it', () => {
		const drills = conceptOf('seventh-chords').parts.guitar!.drills;
		expect(drills.length).toBeGreaterThan(0);
		for (const drill of drills)
			for (const event of buildDrill(drill.settings).events) {
				const { root, quality } = parseChordSymbol(event.label);
				const played = event.shape ?? guitarChordShape(root, quality);
				const drawn = diagrams.find((diagram) => diagram.name === event.label && (diagram.base ?? 1) === played.base);
				expect(drawn?.frets, `${drill.id}: ${event.label}`).toEqual(played.frets);
			}
	});

	it('draws a major, a dominant and a minor seventh in each movable form', () => {
		const figures = SEVENTH_CHORD_SHAPES.sections
			.flatMap(figuresOf)
			.filter((figure): figure is ChordsFigure => figure.kind === 'chords');
		for (const [root, form] of [
			['G', 'E'],
			['C', 'A']
		]) {
			const figure = figures.find(({ caption }) => caption.includes(`in the ${form} form`))!;
			expect(figure.chords.map((chord) => chord.name)).toEqual([`${root}maj7`, `${root}7`, `${root}m7`]);
		}
	});
});
