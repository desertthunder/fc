import { buildDrill } from '@fc/drills';
import { noteAt, pitchClass, TUNINGS } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { figuresOf } from '../figures';
import {
	MAJOR_POSITIONS,
	MINOR_POSITIONS,
	PENTATONIC_CLIMB,
	PENTATONIC_POSITIONS,
	rootToRoot
} from '../lessons/guitar-concepts';
import { PENTATONIC_POSITION } from '../lessons/guitar-playing';
import type { LessonDrill } from '../lessons/types';
import { majorScale, naturalMinor, pentatonicScales } from './scales';
import type { Part } from './types';

const placeKey = ({ string, fret }: { string: number; fret: number }) => `${string}:${fret}`;
const fretboards = (part: Part) =>
	part.sections.flatMap(figuresOf).flatMap((figure) => (figure.kind === 'fretboard' ? [figure] : []));

describe('scale positions on guitar', () => {
	const pentatonic = pentatonicScales.parts.guitar!;
	const major = majorScale.parts.guitar!;
	const minor = naturalMinor.parts.guitar!;

	it('marks every A of the pentatonic position as a root, and keeps its drills inside the position', () => {
		const [board] = fretboards(pentatonic);
		expect(board?.kind).toBe('fretboard');
		if (board?.kind !== 'fretboard') return;
		const guitar = TUNINGS.guitar.strings;
		expect(board.dots).toHaveLength(PENTATONIC_POSITION.length);
		for (const dot of board.dots) {
			const pc = (guitar[dot.string] + dot.fret) % 12;
			expect({ 0: 'C', 2: 'D', 4: 'E', 7: 'G', 9: 'A' }[pc], `${dot.string} ${dot.fret}`).toBe(dot.label);
			expect(dot.role, `${dot.string} ${dot.fret}`).toBe(pc === 9 ? 'root' : 'scale');
		}
		const places = new Set(PENTATONIC_POSITION.map(([string, fret]) => `${string}:${fret}`));
		for (const drill of pentatonic.drills.filter((drill) => drill.id.startsWith('minor-pentatonic/')))
			for (const event of buildDrill(drill.settings).events)
				expect(places.has(`${event.tab?.string}:${event.tab?.fret}`), drill.id).toBe(true);
	});

	it('draws each position on the chord form it sits on, with every root as a square', () => {
		for (const [name, part, positions, root] of [
			['pentatonic', pentatonic, PENTATONIC_POSITIONS, 9],
			['major', major, MAJOR_POSITIONS, 7]
		] as const) {
			const drawn = fretboards(part).filter((figure) => figure.caption.startsWith('Position '));
			expect(drawn, name).toHaveLength(5);
			drawn.forEach((figure, i) => {
				const { position, chord } = positions[i];
				expect(figure.caption, name).toContain(`on the ${position.form} form`);
				expect(figure.dots.map(placeKey).sort()).toEqual(position.places.map(placeKey).sort());
				const form = new Set(chord.map(placeKey));
				for (const dot of figure.dots) {
					const isRoot = pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret)) === root;
					expect(dot.role, `${figure.caption} ${placeKey(dot)}`).toBe(
						isRoot ? 'root' : form.has(placeKey(dot)) ? 'tone' : 'scale'
					);
					if (dot.role === 'tone') expect(form.has(placeKey(dot))).toBe(true);
				}
				for (const place of chord) expect(figure.dots.some((dot) => placeKey(dot) === placeKey(place))).toBe(true);
			});
		}
	});

	it('keeps the position drills inside their positions, and climbs one scale note at a time', () => {
		for (const [part, positions] of [
			[pentatonic, PENTATONIC_POSITIONS],
			[major, MAJOR_POSITIONS]
		] as const) {
			const inside = new Set(positions.flatMap(({ position }) => position.places.map(placeKey)));
			for (const drill of part.drills) {
				for (const event of buildDrill(drill.settings).events) {
					if (!event.tab) throw new Error(`${drill.id} is not a tab drill`);
					expect(inside.has(placeKey({ string: 6 - event.tab.string, fret: event.tab.fret })), drill.id).toBe(true);
				}
			}
		}
		const notes = PENTATONIC_CLIMB.map(({ string, fret }) => noteAt(TUNINGS.guitar, 6 - string, fret));
		const scale = [...new Set(PENTATONIC_POSITIONS.flatMap(({ position }) => position.places.map((p) => p.note)))].sort(
			(a, b) => a - b
		);
		const first = scale.indexOf(notes[0]);
		expect(notes).toEqual(scale.slice(first, first + notes.length));
		expect(new Set(PENTATONIC_CLIMB.map(({ string }) => string)).size).toBe(6);
	});

	it('draws the natural minor as the pentatonic, with only B and F as triangles', () => {
		const [figure, relative] = fretboards(minor);
		const position = MINOR_POSITIONS[0];
		expect(position.form).toBe('E');
		expect(figure.dots.map(placeKey).sort()).toEqual(position.places.map(placeKey).sort());
		const pentatonicPlaces = new Set(PENTATONIC_POSITIONS[0].position.places.map(placeKey));
		for (const dot of figure.dots) {
			const pc = pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret));
			const added = pc === 11 || pc === 5;
			expect(dot.role, placeKey(dot)).toBe(pc === 9 ? 'root' : added ? 'added' : 'scale');
			expect(pentatonicPlaces.has(placeKey(dot)), placeKey(dot)).toBe(!added);
		}
		expect(relative.dots.map(placeKey)).toEqual(figure.dots.map(placeKey));
		for (const dot of relative.dots)
			expect(dot.role).toBe(pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret)) === 0 ? 'root' : 'scale');
	});

	it('plays the pentatonic and then the natural minor, then C major and A minor root to root, in one position', () => {
		const [both, , relative, faster] = minor.drills;
		const inside = new Set(MINOR_POSITIONS[0].places.map(placeKey));
		for (const drill of minor.drills)
			for (const event of buildDrill(drill.settings).events) {
				if (!event.tab) throw new Error(`${drill.id} is not a tab drill`);
				expect(inside.has(placeKey({ string: 6 - event.tab.string, fret: event.tab.fret })), drill.id).toBe(true);
			}
		const pcs = (drill: LessonDrill) => buildDrill(drill.settings).events.map((event) => pitchClass(event.midi[0]));
		const heard = pcs(both);
		const firstAdded = heard.findIndex((pc) => pc === 11 || pc === 5);
		expect(firstAdded).toBe(PENTATONIC_POSITIONS[0].position.places.length * 2 - 1 + 1);
		const line = pcs(relative);
		const c = rootToRoot(MINOR_POSITIONS[0], 0);
		expect(line[0]).toBe(0);
		expect(line[c.length * 2 - 2]).toBe(0);
		expect(line[c.length * 2 - 1]).toBe(9);
		expect(line.at(-1)).toBe(9);
		expect(faster.settings).toEqual(both.settings);
	});
});
