import { buildDrill } from '@fc/drills';
import { chordIntervals, parseChordSymbol, pitchClass, shapeNotes, TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { isTwoHand } from './two-hands';
import { figuresOf } from '../figures';
import { guitarChordShape } from '../guitar';
import { textParts } from '../lesson-text';
import {
	diminishedAndAugmentedChords,
	extendedChords,
	G13_VOICED,
	ONE_FINGER_CHANGES,
	slashChords,
	susAndAddChords
} from './chord-types';
import type { ChordShape } from './content';
import { CONCEPTS, conceptDrills } from './index';
import type { Concept } from './types';

const FOUR = [diminishedAndAugmentedChords, susAndAddChords, extendedChords, slashChords];

const ideaText = (concept: Concept) =>
	concept.sections.flatMap((section) => section.blocks).flatMap((block) => ('text' in block ? [block.text] : []));

const ideaWords = (concept: Concept) =>
	ideaText(concept)
		.flatMap((text) => textParts(text))
		.map((part) => ('text' in part ? part.text : 'link'))
		.join(' ')
		.split(/\s+/)
		.filter(Boolean);

const drawn = (concept: Concept): ChordShape[] =>
	(concept.parts.guitar?.sections ?? [])
		.flatMap(figuresOf)
		.flatMap((figure) => (figure.kind === 'chords' ? figure.chords : []));

/** The pitch classes a diagram sounds, and the ones its name asks for, a slash chord's bass among them. */
const sounds = (shape: ChordShape) => {
	const [symbol, bass] = shape.name.split('/');
	const { root, quality } = parseChordSymbol(symbol);
	const wanted = chordIntervals(quality).map((interval) => pitchClass(root + interval));
	return {
		sounded: new Set(
			shapeNotes(TUNINGS.guitar, { ...shape, frets: [...shape.frets], fingers: [], base: 1 }).map(pitchClass)
		),
		wanted: new Set(bass ? [...wanted, parseChordSymbol(bass).root] : wanted)
	};
};

describe('the four chord type concepts', () => {
	it.each(FOUR)('keeps the idea of $title to 400 words with no instrument named', (concept) => {
		const words = ideaWords(concept);
		expect(words.length).toBeLessThanOrEqual(400);
		expect(words.join(' ')).not.toMatch(/\b(guitar|keys|keyboard|piano|pad|drums?|neck|strings?|frets?)\b/i);
	});

	it.each(FOUR)('draws $title on a keyboard, plays examples with notes and links the Chords page', (concept) => {
		const figures = concept.sections.flatMap(figuresOf);
		expect(figures.some((figure) => figure.kind === 'keyboard')).toBe(true);
		const examples = figures.flatMap((figure) => (figure.kind === 'example' ? [figure] : []));
		expect(examples.length).toBeGreaterThan(0);
		for (const example of examples) expect(example.steps.every((step) => step.notes?.length)).toBe(true);
		expect(ideaText(concept).join(' ')).toMatch(/\[\[chords\?root=[A-G][#b]?&type=[^\]]+\]\]/);
	});

	it.each(FOUR)('gives $title two to four drills, other names and the Chords tag first', (concept) => {
		const count = conceptDrills(concept).filter((drill) => !isTwoHand(drill)).length;
		expect(count).toBeGreaterThanOrEqual(2);
		expect(count).toBeLessThanOrEqual(4);
		expect(concept.aka.length).toBeGreaterThan(0);
		expect(concept.tags[0]).toBe('chords');
	});

	it('sits each one after the concepts it builds on, simplest first', () => {
		const at = (id: string) => CONCEPTS.findIndex((concept) => concept.id === id);
		for (const concept of FOUR)
			for (const id of concept.buildsOn) expect(at(id), concept.id).toBeLessThan(at(concept.id));
		expect(at('diminished-and-augmented-chords')).toBeLessThan(at('sus-and-add-chords'));
		expect(at('seventh-chords')).toBeLessThan(at('extended-chords'));
	});
});

describe('Diminished and augmented chords', () => {
	it('climbs a scale that holds both, and passes through each on its way to the next chord', () => {
		const labels = (index: number) =>
			buildDrill(conceptDrills(diminishedAndAugmentedChords)[index].settings).events.map((event) => event.label);
		expect(labels(0)).toEqual(expect.arrayContaining(['B°', 'C+']));
		expect(labels(1)).toContain('C♯°');
		expect(labels(2)).toContain('C+');
	});
});

describe('Sus and add chords', () => {
	it('draws each chord one finger away from the open triad it starts from, sounding its name', () => {
		for (const [triad, ...changed] of Object.values(ONE_FINGER_CHANGES)) {
			expect(changed.length).toBeGreaterThan(0);
			for (const shape of changed) {
				const moved = shape.frets.filter(
					(fret, string) => fret !== triad.frets[string] || shape.fingers[string] !== triad.fingers[string]
				);
				expect(moved, `${triad.name} to ${shape.name}`).toHaveLength(1);
			}
			for (const shape of [triad, ...changed]) {
				const { sounded, wanted } = sounds(shape);
				expect(sounded, shape.name).toEqual(wanted);
			}
		}
	});
});

describe('Extended chords', () => {
	it('leaves the fifth and eleventh out of G13 and plays it that way in the drills', () => {
		expect(G13_VOICED.map(pitchClass).sort((a, b) => a - b)).toEqual([4, 5, 7, 9, 11]);
		for (const drill of conceptDrills(extendedChords))
			for (const event of buildDrill(drill.settings).events)
				if (event.label === 'G13') expect(event.midi.map(pitchClass), drill.id).not.toContain(2);
	});
});

describe('the guitar parts', () => {
	it('draws every chord a guitar drill plays, in the shape the drill plays it', () => {
		for (const concept of [susAndAddChords, slashChords]) {
			const shapes = new Map(drawn(concept).map((shape) => [shape.name, shape]));
			for (const shape of shapes.values()) {
				const { sounded, wanted } = sounds(shape);
				expect(sounded, shape.name).toEqual(wanted);
			}
			for (const drill of concept.parts.guitar?.drills ?? [])
				for (const event of buildDrill(drill.settings).events) {
					const shape = shapes.get(event.label);
					expect(shape, `${drill.id}: ${event.label}`).toBeDefined();
					const played = event.shape ?? guitarChordShape(event.chord!.root, event.chord!.quality);
					expect(played.frets, `${drill.id}: ${event.label}`).toEqual(shape!.frets);
				}
		}
	});
});
