import { pitchClass } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { figuresOf } from '../figures';
import { textParts } from '../lesson-text';
import { CONCEPTS, orderProblems } from './index';
import {
	CALL,
	callAndResponse,
	chordTonesAndPassingTones,
	HARMONIZED,
	harmonizingAMelody,
	MOTIF_IN_SEQUENCE,
	motifsAndPhrases,
	PASSING_LINE,
	RESPONSE
} from './melody-concepts';
import type { Concept } from './types';

const FOUR = [motifsAndPhrases, chordTonesAndPassingTones, callAndResponse, harmonizingAMelody];
const C_MAJOR = [0, 2, 4, 5, 7, 9, 11];

const ideaWords = (concept: Concept) =>
	concept.sections
		.flatMap((section) => section.blocks)
		.flatMap((block) => ('text' in block ? textParts(block.text) : []))
		.map((part) => ('text' in part ? part.text : 'link'))
		.join(' ')
		.split(/\s+/)
		.filter(Boolean);

const examples = (concept: Concept) =>
	concept.sections.flatMap(figuresOf).flatMap((figure) => (figure.kind === 'example' ? [figure] : []));

/** A melody's scale steps in C major, counting up from C below middle C. */
const steps = (notes: readonly number[]) =>
	notes.map((note) => Math.floor(note / 12) * 7 + C_MAJOR.indexOf(pitchClass(note)));

describe('the four melody concepts', () => {
	it.each(FOUR)('keeps the idea of $title to 400 words with no instrument named', (concept) => {
		const words = ideaWords(concept);
		expect(words.length).toBeLessThanOrEqual(400);
		expect(words.join(' ')).not.toMatch(/\b(guitar|keys|keyboard|piano|pad|drums?|neck|strings?|frets?)\b/i);
	});

	it.each(FOUR)('draws $title on a keyboard and gives it something to play', (concept) => {
		const figures = concept.sections.flatMap(figuresOf);
		expect(figures.some((figure) => figure.kind === 'keyboard')).toBe(true);
		expect(examples(concept).length).toBeGreaterThan(0);
	});

	it('gives three keys drills to each concept with drills, and none to Call and response', () => {
		for (const concept of [motifsAndPhrases, chordTonesAndPassingTones, harmonizingAMelody]) {
			expect(Object.keys(concept.parts), concept.id).toEqual(['keys']);
			expect(concept.parts.keys!.drills, concept.id).toHaveLength(3);
		}
		expect(callAndResponse.parts).toEqual({});
		expect(callAndResponse.ear).toEqual([]);
	});

	it('sits after what each builds on, with the Melody tag first', () => {
		expect(orderProblems(CONCEPTS)).toEqual([]);
		for (const concept of FOUR) expect(concept.tags[0], concept.id).toBe('melody');
		const order = CONCEPTS.map((concept) => concept.id);
		expect(order.indexOf('motifs-and-phrases')).toBeLessThan(order.indexOf('call-and-response'));
		expect(order.indexOf('chord-tones-and-passing-tones')).toBeLessThan(order.indexOf('harmonizing-a-melody'));
	});
});

describe('Motifs and phrases', () => {
	it('keeps the shape of the motif each time it moves up a step', () => {
		const moves = steps(MOTIF_IN_SEQUENCE.slice(0, 16));
		const shape = (start: number) => moves.slice(start + 1, start + 4).map((step, i) => step - moves[start + i]);
		for (const start of [4, 8, 12]) {
			expect(shape(start)).toEqual(shape(0));
			expect(moves[start] - moves[start - 4]).toBe(1);
		}
	});
});

describe('Chord tones and passing tones', () => {
	it('draws chord tones as squares and passing tones as circles', () => {
		const board = chordTonesAndPassingTones.sections.flatMap(figuresOf).find((figure) => figure.kind === 'keyboard');
		expect(board?.kind).toBe('keyboard');
		if (board?.kind !== 'keyboard') return;
		for (const note of board.notes) {
			const chordTone = [0, 4, 7].includes(pitchClass(note.midi));
			expect(note.root ?? false, note.name).toBe(chordTone);
			expect(note.says, note.name).toBe(chordTone ? 'a chord tone' : 'a passing tone');
		}
	});

	it('puts a chord tone on every beat of the example and a passing tone between', () => {
		PASSING_LINE.forEach((note, i) => expect([0, 4, 7].includes(pitchClass(note)), `note ${i}`).toBe(i % 2 === 0));
	});
});

describe('Call and response', () => {
	it('starts the response like the call and ends the call on D and the response on C', () => {
		expect(RESPONSE.slice(0, 5)).toEqual(CALL.slice(0, 5));
		expect(pitchClass(CALL.at(-1)!)).toBe(2);
		expect(pitchClass(RESPONSE.at(-1)!)).toBe(0);
		const [example] = examples(callAndResponse);
		expect(example.steps.reduce((beats, step) => beats + step.beats, 0)).toBe(16);
	});
});

describe('Harmonizing a melody', () => {
	it('puts a note of the bar’s chord under the melody on beats 1 and 3', () => {
		for (const { chord, melody } of HARMONIZED) {
			const tones = chord.map(pitchClass);
			const strong = melody.length === 2 ? melody : [melody[0], melody[2]];
			for (const note of strong) expect(tones, `${note} over ${chord.join(' ')}`).toContain(pitchClass(note));
		}
		const [example] = examples(harmonizingAMelody);
		expect(example.steps.reduce((beats, step) => beats + step.beats, 0)).toBe(16);
	});
});
