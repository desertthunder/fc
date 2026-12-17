import { buildDrill } from '@fc/drills';
import { diatonicChord, pitchClass } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { figuresOf } from '../figures';
import { textParts } from '../lesson-text';
import { arpeggios, chordInPosition, CHORDS, LANDING, POSITION_LINE } from './arpeggios';
import { CONCEPTS, orderProblems } from './index';

const G = 7;
const guitar = arpeggios.parts.guitar!;
const drill = (id: string) => buildDrill(guitar.drills.find((one) => one.id === `arpeggios/${id}`)!.settings);
const chordOf = (degree: number) => diatonicChord(G, 'major', degree).pitchClasses;
const inPosition = new Set(POSITION_LINE.map(({ string, fret }) => `${6 - string}:${fret}`));

/** The pitch classes a drill's bars play, one list a bar. */
const bars = (id: string) =>
	drill(id).events.reduce<number[][]>((list, event) => {
		(list[Math.floor(event.beat / 4)] ??= []).push(pitchClass(event.midi[0]));
		return list;
	}, []);

describe('the idea', () => {
	it('stays under 400 words', () => {
		const words = arpeggios.sections
			.flatMap((section) => section.blocks)
			.flatMap((block) => ('text' in block ? textParts(block.text) : []))
			.map((part) => ('text' in part ? part.text : 'link'))
			.join(' ')
			.split(/\s+/)
			.filter(Boolean);
		expect(words.length).toBeLessThanOrEqual(400);
	});

	it('lands the example line on C, F, G and C at each bar', () => {
		const example = arpeggios.sections
			.flatMap(figuresOf)
			.find((figure) => figure.kind === 'example' && figure.title.startsWith('A line'));
		expect(example?.kind).toBe('example');
		if (example?.kind !== 'example') return;
		let beat = 0;
		const downbeats: number[] = [];
		for (const step of example.steps) {
			if (beat % 4 === 0) downbeats.push(pitchClass(step.notes![0]));
			beat += step.beats;
		}
		expect(downbeats).toEqual([0, 5, 7, 0]);
	});
});

describe('the guitar part', () => {
	it('marks each chord inside the position, root, third and fifth', () => {
		const boards = guitar.sections
			.flatMap(figuresOf)
			.flatMap((figure) => (figure.kind === 'fretboard' ? [figure] : []));
		expect(boards).toHaveLength(3);
		boards.forEach((board, i) => {
			const tones = chordOf(CHORDS[i].degree);
			expect(board.dots).toHaveLength(POSITION_LINE.length);
			for (const dot of board.dots) {
				const place = POSITION_LINE.find((one) => one.string === dot.string && one.fret === dot.fret)!;
				const tone = tones.indexOf(pitchClass(place.note));
				expect(dot.role, `${CHORDS[i].name} ${dot.string}:${dot.fret}`).toBe(
					tone === -1 ? 'scale' : tone === 0 ? 'root' : 'tone'
				);
				if (tone !== -1) expect(dot.label).toBe(['R', '3', '5'][tone]);
			}
		});
	});

	it('finds every note of G, C and D in the position', () => {
		for (const { degree } of CHORDS)
			expect(new Set(chordInPosition(degree).map((place) => place.tone))).toEqual(new Set([0, 1, 2]));
	});

	it('has four play-along drills that stay in the position', () => {
		expect(guitar.drills).toHaveLength(4);
		for (const one of guitar.drills)
			for (const event of buildDrill(one.settings).events)
				expect(inPosition.has(`${event.tab?.string}:${event.tab?.fret}`), one.id).toBe(true);
	});

	it('plays only G, B and D in the G arpeggio, from G to G', () => {
		const notes = bars('g').flat();
		expect(new Set(notes)).toEqual(new Set(chordOf(0)));
		expect(notes[0]).toBe(G);
	});

	it('plays each bar of the I IV V drill from its chord, root first', () => {
		bars('i-iv-v').forEach((bar, i) => {
			const tones = chordOf([0, 3, 4, 0][i]);
			expect(bar[0]).toBe(tones[0]);
			for (const note of bar) expect(tones).toContain(note);
		});
	});

	it('lands the scale line on a chord note at each change, reached by one scale step', () => {
		const downbeats = bars('landing').map((bar) => bar[0]);
		expect(downbeats).toEqual([G, 0, 2, G]);
		const line = LANDING.flat();
		for (let i = 1; i < line.length; i++) expect(Math.abs(line[i] - line[i - 1])).toBe(1);
	});
});

describe('the registry', () => {
	it('sits after what it builds on', () => {
		expect(arpeggios.buildsOn).toEqual(['pentatonic-scales', 'chords-in-a-key']);
		expect(orderProblems(CONCEPTS)).toEqual([]);
	});
});
