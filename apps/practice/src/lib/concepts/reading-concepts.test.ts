import { buildDrill } from '@fc/drills';
import { describe, expect, it } from 'vitest';
import { figureProblems, figuresOf } from '../figures';
import { clefFor } from '../keys-staff';
import { textParts } from '../lesson-text';
import { CONCEPTS, conceptDrills, mainTag } from './index';
import { bassClef, grandStaff, staffAndTrebleClef } from './reading-concepts';
import type { Concept } from './types';

const ALL = [staffAndTrebleClef, bassClef, grandStaff];

const ideaFigures = (concept: Concept) => concept.sections.flatMap(figuresOf);

const ideaText = (concept: Concept) =>
	concept.sections
		.flatMap((section) => section.blocks)
		.flatMap((block) => ('text' in block ? textParts(block.text) : []))
		.map((part) => ('text' in part ? part.text : 'link'))
		.join(' ');

/** The notes a staff figure names, in order. */
const namedOn = (concept: Concept, caption: string) => {
	const figure = ideaFigures(concept).find((one) => one.kind === 'staff' && one.caption.startsWith(caption));
	return figure?.kind === 'staff' ? figure.notes.map((chord) => chord.pitches.join(' ')) : [];
};

describe('the Reading concepts', () => {
	it('keep each idea to 400 words, with a staff figure that has no problems', () => {
		for (const concept of ALL) {
			expect(ideaText(concept).split(/\s+/).filter(Boolean).length, concept.id).toBeLessThanOrEqual(400);
			const staves = ideaFigures(concept).filter((figure) => figure.kind === 'staff');
			expect(staves.length, concept.id).toBeGreaterThan(0);
			for (const figure of ideaFigures(concept)) expect(figureProblems(figure), concept.id).toEqual([]);
		}
	});

	it('sit under Reading, each below the one it builds on', () => {
		const ids = CONCEPTS.filter((concept) => mainTag(concept) === 'reading').map((concept) => concept.id);
		expect(ids.slice(0, 3)).toEqual(['staff-and-treble-clef', 'bass-clef', 'grand-staff']);
		expect(bassClef.buildsOn).toContain('staff-and-treble-clef');
		expect(grandStaff.buildsOn).toContain('bass-clef');
	});

	it('give each clef a way to remember its lines and spaces, and say where its sign points', () => {
		const treble = ideaText(staffAndTrebleClef);
		expect(treble).toContain('Every Good Bird Does Fly');
		expect(treble).toContain('FACE');
		expect(treble).toContain('G clef');
		expect(namedOn(staffAndTrebleClef, 'The lines')).toEqual(['E4', 'G4', 'B4', 'D5', 'F5']);
		expect(namedOn(staffAndTrebleClef, 'The spaces')).toEqual(['F4', 'A4', 'C5', 'E5']);
		expect(namedOn(staffAndTrebleClef, 'The treble clef curls')).toEqual(['G4']);

		const bass = ideaText(bassClef);
		expect(bass).toContain('Good Bikes Don’t Fall Apart');
		expect(bass).toContain('All Cows Eat Grass');
		expect(bass).toContain('F clef');
		expect(namedOn(bassClef, 'The lines')).toEqual(['G2', 'B2', 'D3', 'F3', 'A3']);
		expect(namedOn(bassClef, 'The spaces')).toEqual(['A2', 'C3', 'E3', 'G3']);
		expect(namedOn(bassClef, 'The two dots')).toEqual(['F3']);
	});

	it('play each clef concept’s drills on the staff they open with', () => {
		for (const [concept, clef] of [
			[staffAndTrebleClef, 'treble'],
			[bassClef, 'bass']
		] as const) {
			const drills = conceptDrills(concept);
			expect(drills.length, concept.id).toBeGreaterThan(0);
			for (const drill of drills) {
				expect(drill.instrument, drill.id).toBe('keys');
				expect(drill.settings.type, drill.id).toBe('scale');
				expect(drill.staff, drill.id).toBe(clef);
				expect(clefFor(buildDrill(drill.settings)), drill.id).toBe(clef);
			}
		}
		expect(conceptDrills(grandStaff).map((drill) => drill.staff)).toEqual(['grand']);
	});
});
