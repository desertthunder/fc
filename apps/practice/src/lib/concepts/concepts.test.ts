import { describe, expect, it } from 'vitest';
import { buildDrill } from '@fc/drills';
import { SOURCES } from '../lessons/sources';
import type { Lesson, LessonDrill, Paragraph, Section } from '../lessons/types';
import { headingSlug, linkedLessons, textParts } from '../lesson-text';
import { LESSONS } from '../lessons';
import { figureName, figureProblems, figuresOf } from '../figures';
import { compose } from './compose';
import {
	conceptDrills,
	conceptOfDrill,
	CONCEPTS,
	findConcept,
	findDrill,
	leadsTo,
	linkProblems,
	linkTarget,
	mainTag,
	orderProblems,
	partsOf,
	shownPart,
	tagName,
	tagProblems
} from '.';
import { bluesScale, harmonicAndMelodicMinor, majorScale, naturalMinor, pentatonicScales } from './scales';
import { type Concept, PART_INSTRUMENTS, type Tag, TAGS } from './types';

/** Every drill id on main when concepts were added. Saved takes name drills by these, so each must keep working. */
const SHIPPED_DRILL_IDS = [
	'melody-moves/sequence-down',
	'melody-moves/sequence-up-thirds',
	'melody-moves/chord-loop',
	'melody-moves/chord-tones',
	'major-scale/c-one-octave',
	'major-scale/c-two-octaves',
	'major-scale/c-thirds',
	'major-scale/g-one-octave',
	'minor-scales/natural',
	'minor-scales/harmonic',
	'minor-scales/melodic',
	'minor-scales/natural-thirds',
	'chords-in-a-key/c-up',
	'chords-in-a-key/c-circle',
	'chords-in-a-key/a-minor-up',
	'chords-in-a-key/g-circle',
	'four-chords/doo-wop',
	'four-chords/one-five-six-four',
	'four-chords/six-four-one-five',
	'four-chords/minor-loop',
	'smooth-changes/jumping',
	'smooth-changes/gliding',
	'smooth-changes/circle',
	'smooth-changes/sevenths',
	'modes/f-lydian',
	'modes/g-mixolydian',
	'modes/d-dorian',
	'modes/e-phrygian',
	'modes/b-locrian',
	'seventh-chords/c-up',
	'seventh-chords/c-circle',
	'seventh-chords/two-five-one',
	'seventh-chords/two-five-one-f',
	'pentatonic-blues/c-major-pentatonic',
	'pentatonic-blues/a-minor-pentatonic',
	'pentatonic-blues/a-minor-pentatonic-skips',
	'pentatonic-blues/a-blues',
	'feeling-the-grid/quarters',
	'feeling-the-grid/eighths',
	'feeling-the-grid/offbeats',
	'feeling-the-grid/tresillo',
	'feeling-the-grid/pushes',
	'feeling-the-grid/clave',
	'sticks-warm-ups/eight-on-a-hand',
	'sticks-warm-ups/accent-tap',
	'sticks-warm-ups/double-beat',
	'sticks-warm-ups/singles',
	'sticks-warm-ups/doubles',
	'sticks-warm-ups/paradiddle',
	'diddles-and-rolls/five-stroke',
	'diddles-and-rolls/double-paradiddle',
	'diddles-and-rolls/paradiddle-diddle',
	'flams-and-drags/flam',
	'flams-and-drags/flam-tap',
	'flams-and-drags/flam-accent',
	'flams-and-drags/drag',
	'flams-and-drags/single-drag-tap',
	'neck-and-open-strings/open-strings',
	'neck-and-open-strings/low-naturals',
	'neck-and-open-strings/high-naturals',
	'neck-and-open-strings/open-strings-faster',
	'picking-down-and-up/quarter-downs',
	'picking-down-and-up/one-string-eighths',
	'picking-down-and-up/two-string-crossings',
	'picking-down-and-up/fifth-position',
	'picking-down-and-up/quarter-downs-faster',
	'first-chords/seven-chords',
	'first-chords/em-am',
	'first-chords/a-d',
	'first-chords/g-c-g-d',
	'first-chords/seven-chords-faster',
	'strumming/on-the-beat',
	'strumming/down-down-up',
	'strumming/eight-step',
	'strumming/on-the-beat-faster',
	'sixteenth-strums/sixteenths',
	'sixteenth-strums/muted-two-and-four',
	'sixteenth-strums/sixteenths-muted-changes',
	'sixteenth-strums/sixteenths-faster',
	'power-chords/moving-shape',
	'power-chords/i-vi-vii',
	'power-chords/palm-muted-eighths',
	'power-chords/drop-d',
	'power-chords/moving-shape-faster',
	'minor-pentatonic/up-and-down',
	'minor-pentatonic/threes',
	'minor-pentatonic/pairs-of-strings',
	'minor-pentatonic/up-and-down-faster',
	'hammer-ons-pull-offs-and-slides/hammer-ons',
	'hammer-ons-pull-offs-and-slides/pull-offs',
	'hammer-ons-pull-offs-and-slides/slides',
	'hammer-ons-pull-offs-and-slides/in-the-position',
	'hammer-ons-pull-offs-and-slides/hammer-ons-faster',
	'bends-and-vibrato/half-step-bends',
	'bends-and-vibrato/whole-step-bends',
	'bends-and-vibrato/whole-step-bends-two-strings',
	'bends-and-vibrato/vibrato',
	'bends-and-vibrato/half-step-bends-faster',
	'barre-chords/f',
	'barre-chords/bm',
	'barre-chords/i-iv-v-in-a',
	'barre-chords/i-iv-v-in-b',
	'barre-chords/f-faster',
	'octaves-and-tremolo-picking/octaves-along-strings',
	'octaves-and-tremolo-picking/melody-in-octaves',
	'octaves-and-tremolo-picking/tremolo-one-note',
	'octaves-and-tremolo-picking/tremolo-line',
	'octaves-and-tremolo-picking/octaves-along-strings-faster',
	'picking-across-strings/alternate',
	'picking-across-strings/economy',
	'picking-across-strings/string-skipping',
	'picking-across-strings/arpeggios',
	'picking-across-strings/alternate-faster',
	'fingerpicking-patterns/pima',
	'fingerpicking-patterns/up-and-back',
	'fingerpicking-patterns/alternating-thumb',
	'fingerpicking-patterns/pima-faster',
	'natural-harmonics/each-node',
	'natural-harmonics/melody',
	'natural-harmonics/each-node-faster',
	'artificial-harmonics/touch-g-to-c',
	'artificial-harmonics/pinch',
	'artificial-harmonics/touch-g-to-c-faster',
	'chords-in-a-key-on-guitar/one-four-five-in-g',
	'chords-in-a-key-on-guitar/one-five-six-four-in-g',
	'chords-in-a-key-on-guitar/one-four-five-in-c',
	'chords-in-a-key-on-guitar/one-five-six-four-in-c',
	'chords-in-a-key-on-guitar/one-four-five-in-g-faster',
	'intervals-on-the-neck/fifths-and-fourths',
	'intervals-on-the-neck/thirds',
	'intervals-on-the-neck/octaves',
	'intervals-on-the-neck/across-the-b-string',
	'intervals-on-the-neck/fifths-and-fourths-faster',
	'notes-on-the-neck/string-6',
	'notes-on-the-neck/string-5',
	'notes-on-the-neck/octaves-on-strings-4-and-3',
	'notes-on-the-neck/octaves-on-strings-2-and-1',
	'notes-on-the-neck/string-6-faster',
	'how-a-chord-is-built/e-to-em',
	'how-a-chord-is-built/a-to-am',
	'how-a-chord-is-built/major-from-the-root',
	'how-a-chord-is-built/major-and-minor-from-the-root',
	'how-a-chord-is-built/e-to-em-faster',
	'five-shapes-of-one-chord/c-up-the-neck',
	'five-shapes-of-one-chord/c-down-the-neck',
	'five-shapes-of-one-chord/am-up-the-neck',
	'five-shapes-of-one-chord/c-up-the-neck-faster',
	'five-positions-of-the-pentatonic/positions-1-to-3',
	'five-positions-of-the-pentatonic/positions-4-and-5',
	'five-positions-of-the-pentatonic/climb',
	'five-positions-of-the-pentatonic/positions-1-to-3-faster',
	'major-scale-positions/steps-positions-1-to-3',
	'major-scale-positions/steps-positions-4-and-5',
	'major-scale-positions/thirds',
	'major-scale-positions/steps-positions-1-to-3-faster',
	'minor-scale-and-relative-minor/pentatonic-then-minor',
	'minor-scale-and-relative-minor/minor-in-thirds',
	'minor-scale-and-relative-minor/c-major-then-a-minor',
	'minor-scale-and-relative-minor/pentatonic-then-minor-faster',
	'seven-chords-up-the-neck/up-the-scale-in-g',
	'seven-chords-up-the-neck/up-the-scale-in-c',
	'seven-chords-up-the-neck/around-the-circle-in-g',
	'seven-chords-up-the-neck/up-the-scale-in-g-faster',
	'triads-on-the-top-three-strings/g-in-three-places',
	'triads-on-the-top-three-strings/one-four-five',
	'triads-on-the-top-three-strings/one-five-six-four',
	'triads-on-the-top-three-strings/g-in-three-places-faster',
	'thirds-and-sixths/thirds-on-strings-2-and-1',
	'thirds-and-sixths/thirds-one-note-at-a-time',
	'thirds-and-sixths/sixths-on-strings-3-and-1',
	'thirds-and-sixths/thirds-on-strings-2-and-1-faster'
];

const concept = (id: string, buildsOn: string[] = [], tags: Tag[] = ['scales']): Concept => ({
	id,
	title: id,
	aka: [],
	summary: '',
	tags,
	sections: [],
	parts: {},
	ear: [],
	buildsOn,
	sources: []
});

const sectionsOf = (concept: Concept): Section[] => [
	...concept.sections,
	...PART_INSTRUMENTS.flatMap((instrument) => concept.parts[instrument]?.sections ?? [])
];

const paragraphs = (sections: readonly Section[]): Paragraph[] =>
	sections.flatMap((section) => section.blocks.filter((block): block is Paragraph => 'text' in block));

/** The concepts written whole, with no lesson behind them. */
const WRITTEN = [majorScale, naturalMinor, harmonicAndMelodicMinor, pentatonicScales, bluesScale];

describe('the registry', () => {
	it('holds the 39 concepts made from the lessons, each id once', () => {
		expect(CONCEPTS).toHaveLength(39);
		expect(new Set(CONCEPTS.map((concept) => concept.id)).size).toBe(39);
	});

	it('gives every concept a title, a summary and a part or an idea', () => {
		for (const concept of CONCEPTS) {
			expect(concept.title, concept.id).not.toBe('');
			expect(concept.summary, concept.id).not.toBe('');
			expect(Object.keys(concept.parts).length, concept.id).toBeGreaterThan(0);
		}
	});

	it('uses only tags from the list, one to three each', () => {
		expect(tagProblems(CONCEPTS)).toEqual([]);
	});

	it('links only to concepts that exist, with no loops', () => {
		expect(linkProblems(CONCEPTS)).toEqual([]);
	});

	it('lists a concept below every concept it builds on with the same main tag', () => {
		expect(orderProblems(CONCEPTS)).toEqual([]);
	});

	it('groups the concepts by main tag in the order of the tag list', () => {
		const order = CONCEPTS.map((concept) => TAGS.findIndex((tag) => tag.id === mainTag(concept)));
		expect(order).toEqual(order.toSorted((a, b) => a - b));
	});

	it('keeps every section of every lesson, each in one concept', () => {
		/** A section's heading, text and figures, leaving out the cite numbers that change when lessons join. */
		const words = (section: Section) =>
			JSON.stringify([section.heading, section.blocks.map((block) => ('text' in block ? block.text : block))]);
		const sections = CONCEPTS.flatMap(sectionsOf).map(words);
		for (const lesson of LESSONS)
			for (const section of lesson.sections)
				expect(
					sections.filter((other) => other === words(section)),
					`${lesson.id}: ${section.heading ?? 'opening'}`
				).toHaveLength(1);
		expect(sections).toHaveLength(
			LESSONS.flatMap((lesson) => lesson.sections).length + WRITTEN.flatMap(sectionsOf).length
		);
	});

	it('keeps every drill of every lesson, each in one concept, in the part of the instrument it is played on', () => {
		const drills = CONCEPTS.flatMap(conceptDrills);
		expect(drills.toSorted((a, b) => a.id.localeCompare(b.id))).toEqual(
			[...LESSONS.flatMap((lesson) => lesson.drills), ...WRITTEN.flatMap(conceptDrills)].toSorted((a, b) =>
				a.id.localeCompare(b.id)
			)
		);
		for (const concept of CONCEPTS)
			for (const instrument of PART_INSTRUMENTS)
				for (const drill of concept.parts[instrument]?.drills ?? [])
					expect(drill.instrument, drill.id).toBe(instrument);
	});

	it('cites only sources the concept lists, and the same ones the lesson cited', () => {
		const cited = (lesson: Lesson) =>
			new Map(
				paragraphs(lesson.sections).map((paragraph) => [
					paragraph.text,
					(paragraph.cites ?? []).map((n) => lesson.sources[n - 1].url)
				])
			);
		const lessons = new Map(LESSONS.flatMap((lesson) => [...cited(lesson)]));
		for (const concept of CONCEPTS) {
			expect(new Set(concept.sources.map((source) => source.url)).size, concept.id).toBe(concept.sources.length);
			if (WRITTEN.includes(concept)) continue;
			for (const paragraph of paragraphs(sectionsOf(concept))) {
				const urls = (paragraph.cites ?? []).map((n) => concept.sources[n - 1]?.url);
				expect(urls, `${concept.id}: ${paragraph.text}`).toEqual(lessons.get(paragraph.text));
			}
		}
	});

	it('cites at least one source in every concept, and uses every source it lists', () => {
		for (const concept of CONCEPTS) {
			const cited = new Set(paragraphs(sectionsOf(concept)).flatMap((paragraph) => paragraph.cites ?? []));
			expect(
				[...cited].toSorted((a, b) => a - b),
				concept.id
			).toEqual(concept.sources.map((_, i) => i + 1));
		}
	});

	it('draws every figure of every concept as written', () => {
		for (const concept of CONCEPTS)
			for (const figure of sectionsOf(concept).flatMap(figuresOf))
				expect(figureProblems(figure), `${concept.id}: ${figureName(figure)}`).toEqual([]);
	});
});

describe('the scale concepts', () => {
	it('names no instrument in the idea', () => {
		for (const concept of WRITTEN)
			for (const paragraph of paragraphs(concept.sections))
				expect(paragraph.text, concept.id).not.toMatch(
					/\b(keyboard|piano|guitar|neck|strings?|frets?|white keys?|black keys?)\b/i
				);
	});

	it('links to concepts, never to a lesson', () => {
		for (const concept of WRITTEN)
			for (const paragraph of paragraphs(sectionsOf(concept)))
				for (const id of linkedLessons(paragraph.text))
					expect(findConcept(id), `${concept.id} links to ${id}`).toBeDefined();
	});

	it('leaves no lesson behind', () => {
		const ids = LESSONS.map((lesson) => lesson.id);
		for (const id of [
			'major-scale',
			'major-scale-positions',
			'minor-scales',
			'minor-scale-and-relative-minor',
			'pentatonic-blues',
			'minor-pentatonic',
			'five-positions-of-the-pentatonic'
		])
			expect(ids, id).not.toContain(id);
	});
});

describe('drills', () => {
	it('finds every drill id that has shipped, by its whole id', () => {
		expect(SHIPPED_DRILL_IDS).toHaveLength(171);
		for (const id of SHIPPED_DRILL_IDS) {
			expect(findDrill(id)?.id, id).toBe(id);
			expect(conceptOfDrill(id), id).toBeDefined();
		}
	});

	it('finds a drill whose id does not start with its concept', () => {
		expect(conceptOfDrill('minor-pentatonic/threes')?.id).toBe('pentatonic-scales');
		expect(conceptOfDrill('pentatonic-blues/a-blues')?.id).toBe('blues-scale');
		expect(conceptOfDrill('minor-scales/harmonic')?.id).toBe('harmonic-and-melodic-minor');
	});

	it('finds nothing for an id that is not a drill', () => {
		expect(findDrill('minor-pentatonic')).toBeUndefined();
		expect(findDrill('minor-pentatonic/nope')).toBeUndefined();
		expect(conceptOfDrill('nope')).toBeUndefined();
	});
});

describe('links between concepts', () => {
	it('works out "Leads to" as the reverse of "Builds on"', () => {
		for (const concept of CONCEPTS)
			for (const id of concept.buildsOn) expect(leadsTo(id), `${id} > ${concept.id}`).toContain(concept.id);
		for (const concept of CONCEPTS)
			for (const id of leadsTo(concept.id)) expect(findConcept(id)?.buildsOn).toContain(concept.id);
		expect(leadsTo('pentatonic-scales')).toContain('blues-scale');
	});

	it('reports a link to a concept that does not exist', () => {
		expect(linkProblems([concept('a', ['nope'])])).toEqual(['a builds on nope, which does not exist']);
	});

	it('reports links that form a loop', () => {
		expect(linkProblems([concept('a', ['c']), concept('b', ['a']), concept('c', ['b'])])).toEqual([
			'Loop: a > c > b > a'
		]);
		expect(linkProblems([concept('a', ['a'])])).toEqual(['Loop: a > a']);
	});

	it('reports an id that is in the registry twice', () => {
		expect(linkProblems([concept('a'), concept('a')])).toEqual(['a is in the registry twice']);
	});

	it('reports a concept above one it builds on with the same main tag, and nothing across tags', () => {
		expect(orderProblems([concept('a', ['b']), concept('b')])).toEqual(['a sits above b, which it builds on']);
		expect(orderProblems([concept('a', ['b'], ['chords']), concept('b')])).toEqual([]);
		expect(orderProblems([concept('b'), concept('a', ['b'])])).toEqual([]);
	});
});

describe('the instrument a page shows', () => {
	const major = findConcept('major-scale')!;
	const grid = findConcept('sixteenth-note-grid')!;

	it('lists the parts a concept has, in the order Keys, Guitar, Pad', () => {
		expect(partsOf(major)).toEqual(['keys', 'guitar']);
		expect(partsOf(findConcept('flams-and-drags')!)).toEqual(['pad']);
		expect(partsOf(concept('empty'))).toEqual([]);
	});

	it('opens on the saved instrument when the concept has a part for it', () => {
		expect(shownPart(major, 'guitar')).toBe('guitar');
		expect(shownPart(major, 'keys')).toBe('keys');
	});

	it('shows the first part when the saved instrument has none, without changing the saved choice', () => {
		expect(shownPart(major, 'pad')).toBe('keys');
		expect(shownPart(findConcept('note-names')!, 'keys')).toBe('guitar');
		expect(shownPart(grid, 'guitar')).toBe(partsOf(grid)[0]);
	});

	it('lets ?on= win over the saved choice, and ignores it when the concept has no such part', () => {
		expect(shownPart(major, 'keys', 'guitar')).toBe('guitar');
		expect(shownPart(major, 'guitar', 'pad')).toBe('guitar');
		expect(shownPart(major, 'guitar', 'nonsense')).toBe('guitar');
	});

	it('shows nothing for a concept with no part', () => {
		expect(shownPart(concept('empty'), 'keys', 'keys')).toBeUndefined();
	});
});

describe('links in the text', () => {
	it('leads every link in every concept to a concept', () => {
		let links = 0;
		for (const one of CONCEPTS)
			for (const paragraph of paragraphs(sectionsOf(one)))
				for (const part of textParts(paragraph.text))
					if ('lesson' in part) {
						links++;
						expect(linkTarget(part.lesson, part.heading), `${one.id} links to ${part.lesson}`).toBeDefined();
					}
		expect(links).toBeGreaterThan(0);
		expect(CONCEPTS.flatMap((one) => paragraphs(sectionsOf(one))).flatMap((p) => linkedLessons(p.text)).length).toBe(
			links
		);
	});

	it('leads a concept id to its page', () => {
		expect(linkTarget('modes')).toEqual({ concept: findConcept('modes') });
		expect(linkTarget('nope')).toBeUndefined();
	});

	it("leads a lesson id to the concept its text went into, on that lesson's part", () => {
		expect(linkTarget('chords-in-a-key')).toEqual({ concept: findConcept('chords-in-a-key') });
		expect(linkTarget('chords-in-a-key-on-guitar')).toEqual({ concept: findConcept('chords-in-a-key'), on: 'guitar' });
		expect(linkTarget('intervals-on-the-neck')).toEqual({ concept: findConcept('intervals') });
		expect(linkTarget('major-scale-positions')).toBeUndefined();
		expect(linkTarget('first-chords')).toEqual({ concept: findConcept('open-chords') });
	});

	it('leads a heading to the concept and the part that hold it, and to the page when no part does', () => {
		const major = findConcept('major-scale')!;
		const heading = major.parts.guitar!.sections.find((section) => section.heading)!.heading!;
		expect(linkTarget('major-scale', headingSlug(heading))).toEqual({
			concept: major,
			on: 'guitar',
			heading: headingSlug(heading)
		});
		expect(linkTarget('major-scale', 'no-such-heading')).toEqual({ concept: major });
	});
});

describe('tags', () => {
	it('reports a tag that is not on the list', () => {
		expect(tagProblems([concept('a', [], ['scales', 'jazz' as Tag])])).toEqual(['a has the unknown tag jazz']);
	});

	it('reports no tags, more than three, or a repeat', () => {
		expect(tagProblems([concept('a', [], [])])).toEqual(['a has 0 tags']);
		expect(tagProblems([concept('a', [], ['scales', 'chords', 'harmony', 'form'])])).toEqual(['a has 4 tags']);
		expect(tagProblems([concept('a', [], ['scales', 'scales'])])).toEqual(['a repeats a tag']);
	});

	it('takes the first tag as the main tag, and names each tag', () => {
		expect(mainTag(findConcept('power-chords')!)).toBe('chords');
		expect(findConcept('power-chords')?.tags).toContain('technique');
		expect(tagName('notes')).toBe('Notes and intervals');
		expect(TAGS.map((tag) => tag.name)).toEqual([
			'Rhythm',
			'Notes and intervals',
			'Scales',
			'Chords',
			'Harmony',
			'Melody',
			'Form',
			'Reading',
			'Technique'
		]);
	});
});

describe('compose', () => {
	const drill = (id: string, instrument: LessonDrill['instrument']): LessonDrill => ({
		id,
		title: id,
		note: '',
		instrument,
		bpm: 60,
		settings: { type: 'rhythm', rhythm: 'eighths' }
	});
	const keys: Lesson = {
		id: 'keys-lesson',
		title: 'Keys',
		summary: '',
		sections: [
			{ blocks: [{ text: 'First idea.', cites: [1, 2] }] },
			{ heading: 'Second idea', blocks: [{ text: 'Second.', cites: [2] }] }
		],
		sources: [SOURCES.modes, SOURCES.pentatonic],
		drills: [drill('keys-lesson/one', 'keys'), drill('keys-lesson/two', 'keys')]
	};
	const guitar: Lesson = {
		id: 'guitar-lesson',
		title: 'Guitar',
		summary: '',
		sections: [{ blocks: [{ text: 'On the neck.', cites: [1, 2] }] }],
		sources: [SOURCES.pentatonic, SOURCES.minorScales],
		drills: [drill('guitar-lesson/one', 'guitar')]
	};
	const entry = { id: 'x', title: 'X', aka: [], summary: '', tags: ['scales'] as Tag[], buildsOn: [] };

	it('lists each source once and renumbers the cites to match', () => {
		const made = compose({
			...entry,
			from: [
				{ lesson: keys, text: 'idea' },
				{ lesson: guitar, text: 'guitar' }
			]
		});
		expect(made.sources).toEqual([SOURCES.modes, SOURCES.pentatonic, SOURCES.minorScales]);
		expect(paragraphs(made.sections).map((p) => p.cites)).toEqual([[1, 2], [2]]);
		expect(paragraphs(made.parts.guitar!.sections).map((p) => p.cites)).toEqual([[2, 3]]);
	});

	it('puts the text where the entry says and each drill in the part of its instrument', () => {
		const made = compose({
			...entry,
			from: [
				{ lesson: keys, text: 'idea' },
				{ lesson: guitar, text: 'guitar' }
			]
		});
		expect(made.parts.keys).toEqual({ sections: [], drills: keys.drills });
		expect(made.parts.guitar?.drills).toEqual(guitar.drills);
		expect(made.parts.pad).toBeUndefined();
	});

	it('takes only the sections and drills picked from a lesson that holds two ideas', () => {
		const made = compose({
			...entry,
			from: [{ lesson: keys, text: 'idea', sections: [1], drills: ['keys-lesson/two'] }]
		});
		expect(made.sections.map((section) => section.heading)).toEqual(['Second idea']);
		expect(made.parts.keys?.drills.map((d) => d.id)).toEqual(['keys-lesson/two']);
	});

	it('puts ear drills with the concept, in no part, and counts them among its drills', () => {
		const ear: LessonDrill = {
			...drill('keys-lesson/by-ear', 'keys'),
			settings: { type: 'ear', kind: 'chord', answers: ['', 'm'] }
		};
		const made = compose({ ...entry, from: [{ lesson: { ...keys, drills: [...keys.drills, ear] }, text: 'idea' }] });
		expect(made.ear).toEqual([ear]);
		expect(made.parts.keys?.drills).toEqual(keys.drills);
		expect(conceptDrills(made).map((d) => d.id)).toEqual(['keys-lesson/one', 'keys-lesson/two', 'keys-lesson/by-ear']);
	});

	it('refuses a drill played on an instrument no part covers', () => {
		const ukulele = { ...guitar, drills: [drill('guitar-lesson/uke', 'ukulele')] };
		expect(() => compose({ ...entry, from: [{ lesson: ukulele, text: 'guitar' }] })).toThrow('ukulele');
	});
});

describe('the written rhythm concepts', () => {
	const written = ['note-values-and-rests', 'time-signatures', 'syncopation', 'swing-and-shuffle'].map((id) =>
		findConcept(id)!
	);
	const words = (concept: Concept) =>
		paragraphs(concept.sections)
			.map((paragraph) => paragraph.text)
			.join(' ')
			.split(/\s+/)
			.filter(Boolean);

	it('keeps each idea to 400 words, with no instrument named', () => {
		for (const concept of written) {
			expect(words(concept).length, concept.id).toBeLessThanOrEqual(400);
			expect(words(concept).join(' '), concept.id).not.toMatch(/\b(guitar|keys|keyboard|piano|pad|drums?|sticks?)\b/i);
		}
	});

	it('gives each idea a counted rhythm figure and something to play', () => {
		for (const concept of written) {
			const figures = concept.sections.flatMap((section) => section.blocks.filter((block) => 'kind' in block));
			expect(
				figures.some((figure) => figure.kind === 'rhythm' && (figure.bars?.length ?? 0) > 0),
				concept.id
			).toBe(true);
			expect(
				figures.some((figure) => figure.kind === 'example'),
				concept.id
			).toBe(true);
		}
	});

	it('gives each three or four drills, main tag Rhythm, sitting simplest first', () => {
		for (const concept of written) {
			expect(conceptDrills(concept).length, concept.id).toBeGreaterThanOrEqual(3);
			expect(conceptDrills(concept).length, concept.id).toBeLessThanOrEqual(4);
			expect(mainTag(concept), concept.id).toBe('rhythm');
		}
		expect(CONCEPTS.slice(0, 5).map((concept) => concept.id)).toEqual([
			'note-values-and-rests',
			'time-signatures',
			'sixteenth-note-grid',
			'syncopation',
			'swing-and-shuffle'
		]);
	});

	it('says 6/8 is felt as two beats of three', () => {
		expect(words(findConcept('time-signatures')!).join(' ')).toContain('felt as two beats of three, not as six beats');
	});

	it('plays Time signatures in 3/4 and 6/8 and Swing and shuffle in triplets', () => {
		const meters = conceptDrills(findConcept('time-signatures')!).map((drill) => buildDrill(drill.settings).meter);
		expect(new Set(meters)).toEqual(new Set(['3/4', '6/8']));
		const swing = findConcept('swing-and-shuffle')!.parts.pad!.drills;
		expect(swing.every((drill) => buildDrill(drill.settings).stepsPerBar === 12)).toBe(true);
	});
});
