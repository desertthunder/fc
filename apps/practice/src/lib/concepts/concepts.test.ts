import { describe, expect, it } from 'vitest';
import { isTwoHand } from './two-hands';
import { buildDrill } from '@fc/drills';
import { pitchClass, RHYTHMS, type ScaleName, SCALES } from '@fc/theory';
import type { LessonDrill, Paragraph, Section } from './content';
import { headingSlug, linkedLessons, textParts } from '../lesson-text';
import { figuresOf as sectionFigures } from '../figures';
import { SCALE_CONCEPTS } from '../lookup-concepts';
import { describeRhythm, groupsOf } from '../rhythm-figure';
import { written } from './written';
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
	cards: [],
	buildsOn,
	sources: []
});

const sectionsOf = (concept: Concept): Section[] => [
	...concept.sections,
	...PART_INSTRUMENTS.flatMap((instrument) => concept.parts[instrument]?.sections ?? [])
];

const paragraphs = (sections: readonly Section[]): Paragraph[] =>
	sections.flatMap((section) => section.blocks.filter((block): block is Paragraph => 'text' in block));

describe('the registry', () => {
	it('holds each concept id once', () => {
		expect(new Set(CONCEPTS.map((concept) => concept.id)).size).toBe(CONCEPTS.length);
	});

	it('gives every concept a title, a summary and a part or an idea', () => {
		for (const concept of CONCEPTS) {
			expect(concept.title, concept.id).not.toBe('');
			expect(concept.summary, concept.id).not.toBe('');
			expect(Object.keys(concept.parts).length + concept.sections.length, concept.id).toBeGreaterThan(0);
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

	it('keeps every drill that has shipped, each in one concept, in the part of the instrument it is played on', () => {
		const drills = new Set(CONCEPTS.flatMap(conceptDrills).map((drill) => drill.id));
		for (const id of SHIPPED_DRILL_IDS) expect(drills.has(id), id).toBe(true);
		for (const concept of CONCEPTS)
			for (const instrument of PART_INSTRUMENTS)
				for (const drill of concept.parts[instrument]?.drills ?? [])
					expect(drill.instrument, drill.id).toBe(instrument);
	});

	it('cites only sources the concept lists, lists each one once, and cites every one it lists', () => {
		for (const concept of CONCEPTS) {
			expect(new Set(concept.sources.map((source) => source.url)).size, concept.id).toBe(concept.sources.length);
			const cited = new Set(paragraphs(sectionsOf(concept)).flatMap((paragraph) => paragraph.cites ?? []));
			for (const n of cited) expect(concept.sources[n - 1], `${concept.id} cites ${n}`).toBeDefined();
			expect(cited.size, concept.id).toBe(concept.sources.length);
		}
	});
});

describe('drills', () => {
	it('finds every drill id that has shipped, by its whole id', () => {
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
		expect(shownPart(findConcept('open-chords')!, 'keys')).toBe('guitar');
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

	it('leads nowhere from the id of a lesson that is gone', () => {
		expect(linkTarget('major-scale-positions')).toBeUndefined();
		expect(linkTarget('first-chords')).toBeUndefined();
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
			'Technique',
			'Practicing'
		]);
	});
});

describe('written', () => {
	const drill = (id: string, instrument: LessonDrill['instrument']): LessonDrill => ({
		id,
		title: id,
		note: '',
		instrument,
		bpm: 60,
		settings: { type: 'rhythm', rhythm: 'eighths' }
	});
	const entry = { id: 'x', title: 'X', summary: '', tags: ['chords'] as Tag[], buildsOn: [], sources: [] };
	const idea = [{ blocks: [{ text: 'On any instrument.' }] }];
	const neck = [{ blocks: [{ text: 'On the neck.' }] }];

	it('keeps the idea and the text of each part where it is written', () => {
		const made = written({ ...entry, sections: idea, guitar: neck, drills: [] });
		expect(made.sections).toEqual(idea);
		expect(made.parts).toEqual({ guitar: { sections: neck, drills: [] } });
		expect(made.aka).toEqual([]);
	});

	it('puts each drill in the part of its instrument, with or without text there, and ear drills in no part', () => {
		const ear: LessonDrill = {
			...drill('x/by-ear', 'keys'),
			settings: { type: 'ear', kind: 'chord', answers: ['', 'm'] }
		};
		const made = written({
			...entry,
			sections: idea,
			guitar: neck,
			drills: [drill('x/keys', 'keys'), drill('x/guitar', 'guitar'), ear]
		});
		expect(made.parts.keys).toEqual({ sections: [], drills: [drill('x/keys', 'keys')] });
		expect(made.parts.guitar).toEqual({ sections: neck, drills: [drill('x/guitar', 'guitar')] });
		expect(made.ear).toEqual([ear]);
	});

	it('refuses a drill played on an instrument no part covers', () => {
		expect(() => written({ ...entry, drills: [drill('x/uke', 'ukulele')] })).toThrow('ukulele');
	});
});

describe('the written rhythm concepts', () => {
	const written = [
		'note-values-and-rests',
		'time-signatures',
		'syncopation',
		'swing-and-shuffle',
		'triplets',
		'polyrhythm',
		'odd-meters'
	].map((id) => findConcept(id)!);
	const figuresOf = (concept: Concept) =>
		concept.sections.flatMap((section) => section.blocks.filter((block) => 'kind' in block));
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
		for (const id of ['triplets', 'polyrhythm', 'odd-meters'])
			expect(conceptDrills(findConcept(id)!), id).toHaveLength(3);
		expect(CONCEPTS.slice(0, 8).map((concept) => concept.id)).toEqual([
			'note-values-and-rests',
			'time-signatures',
			'sixteenth-note-grid',
			'syncopation',
			'swing-and-shuffle',
			'triplets',
			'polyrhythm',
			'odd-meters'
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

	it('gives Polyrhythm its spoken phrases and draws both hands, landing together', () => {
		const text = words(findConcept('polyrhythm')!).join(' ');
		expect(text).toContain('"cold cup of tea"');
		expect(text).toContain('"pass the golden butter"');
		const hands = figuresOf(findConcept('polyrhythm')!).filter((figure) => figure.kind === 'rhythm');
		expect(hands).toHaveLength(2);
		for (const figure of hands) expect(describeRhythm(figure)).toContain('Together: 1.');
		for (const drill of conceptDrills(findConcept('polyrhythm')!))
			expect(drill.settings.type === 'rhythm' && RHYTHMS[drill.settings.rhythm].family, drill.id).toBe('polyrhythm');
	});

	it('draws Odd meters with each grouping and plays them in 5/4 and 7/8', () => {
		const groupings = figuresOf(findConcept('odd-meters')!).flatMap((figure) =>
			figure.kind === 'rhythm' ? [`${figure.meter} ${groupsOf(figure).join('+')}`] : []
		);
		expect(groupings).toEqual(['5/4 3+2', '5/4 2+3', '7/8 2+2+3', '7/8 3+2+2']);
		const meters = conceptDrills(findConcept('odd-meters')!).map((drill) => buildDrill(drill.settings).meter);
		expect(new Set(meters)).toEqual(new Set(['5/4', '7/8']));
	});
});

describe('the harmony concepts', () => {
	const harmony = [
		'roman-numerals',
		'harmonic-function',
		'cadences',
		'ii-v-i',
		'twelve-bar-blues',
		'secondary-dominants',
		'borrowed-chords',
		'modulation'
	].map((id) => findConcept(id)!);
	const figuresOf = (concept: Concept) =>
		concept.sections.flatMap((section) => section.blocks.filter((block) => 'kind' in block));
	const words = (concept: Concept) =>
		paragraphs(concept.sections)
			.map((paragraph) => paragraph.text)
			.join(' ')
			.split(/\s+/)
			.filter(Boolean);

	it('keeps each idea to 400 words, with no instrument named and a figure', () => {
		for (const concept of harmony) {
			expect(words(concept).length, concept.id).toBeLessThanOrEqual(400);
			expect(words(concept).join(' '), concept.id).not.toMatch(/\b(guitar|keys|keyboard|piano|pad|drums?|sticks?)\b/i);
			expect(figuresOf(concept).length, concept.id).toBeGreaterThan(0);
			expect(
				figuresOf(concept).every((figure) => figure.kind !== 'example' || figure.steps.some((step) => step.notes)),
				concept.id
			).toBe(true);
		}
	});

	it('gives each three or four drills, main tag Harmony, after Chords in a key', () => {
		for (const concept of harmony) {
			const played = conceptDrills(concept).filter((drill) => drill.settings.type !== 'ear' && !isTwoHand(drill));
			expect(played.length, concept.id).toBeGreaterThanOrEqual(3);
			expect(played.length, concept.id).toBeLessThanOrEqual(4);
			expect(mainTag(concept), concept.id).toBe('harmony');
		}
		const ids = CONCEPTS.map((concept) => concept.id);
		expect(ids.slice(ids.indexOf('chords-in-a-key'), ids.indexOf('voice-leading') + 1)).toEqual([
			'chords-in-a-key',
			'roman-numerals',
			'harmonic-function',
			'four-chord-progressions',
			'cadences',
			'ii-v-i',
			'twelve-bar-blues',
			'secondary-dominants',
			'borrowed-chords',
			'modulation',
			'voice-leading'
		]);
	});

	it('plays all four cadences from the same start, so only the last two chords differ', () => {
		const examples = figuresOf(findConcept('cadences')!).filter((figure) => figure.kind === 'example');
		expect(examples.map((example) => example.title)).toEqual(['Authentic', 'Plagal', 'Half', 'Deceptive']);
		const starts = examples.map((example) => JSON.stringify(example.steps.slice(0, -2)));
		expect(new Set(starts).size).toBe(1);
		const ends = examples.map((example) => JSON.stringify(example.steps.slice(-2)));
		expect(new Set(ends).size).toBe(4);
		const drills = findConcept('cadences')!.parts.keys!.drills.map((drill) =>
			drill.settings.type === 'chords' ? drill.settings.order : []
		);
		expect(new Set(drills.map((order) => JSON.stringify([...order].slice(0, -2)))).size).toBe(1);
	});

	it('links ii V I to the Progressions page with it picked', () => {
		expect(words(findConcept('ii-v-i')!).join(' ')).toContain('[[progressions?key=C&scale=major&progression=251]]');
	});

	it('draws the twelve bars as a grid of chords, and links to the Progressions page', () => {
		const blues = findConcept('twelve-bar-blues')!;
		const grids = figuresOf(blues).filter((figure) => figure.kind === 'table');
		expect(grids[0]).toMatchObject({ head: ['Line', 'Bar 1', 'Bar 2', 'Bar 3', 'Bar 4'] });
		expect(grids[0].kind === 'table' && grids[0].rows.map((row) => row.slice(1))).toEqual([
			['I7', 'I7', 'I7', 'I7'],
			['IV7', 'IV7', 'I7', 'I7'],
			['V7', 'IV7', 'I7', 'I7']
		]);
		expect(words(blues).join(' ')).toContain('[[progressions?');
	});

	it('shows how far apart the keys of Modulation are on the circle', () => {
		expect(figuresOf(findConcept('modulation')!).some((figure) => figure.kind === 'circle')).toBe(true);
	});
});

describe('the harmony moves', () => {
	const moves = ['pedal-points-and-drones', 'tonnetz-moves', 'tritone-substitution'].map((id) => findConcept(id)!);
	const figuresOf = (concept: Concept) =>
		concept.sections.flatMap((section) => section.blocks.filter((block) => 'kind' in block));
	const text = (concept: Concept) => paragraphs(concept.sections).map((paragraph) => paragraph.text);

	it('keeps each idea to 400 words, with no instrument named, a keyboard figure and examples that play', () => {
		for (const concept of moves) {
			const words = text(concept).join(' ').split(/\s+/).filter(Boolean);
			expect(words.length, concept.id).toBeLessThanOrEqual(400);
			expect(words.join(' '), concept.id).not.toMatch(/\b(guitar|keys|keyboard|piano|pad|drums?|sticks?)\b/i);
			expect(
				figuresOf(concept).some((figure) => figure.kind === 'keyboard'),
				concept.id
			).toBe(true);
			const examples = figuresOf(concept).filter((figure) => figure.kind === 'example');
			expect(examples.length, concept.id).toBeGreaterThan(0);
			expect(
				examples.every((example) => example.steps.every((step) => step.notes?.length)),
				concept.id
			).toBe(true);
		}
	});

	it('gives each two or three drills, main tag Harmony, after Voice leading', () => {
		for (const concept of moves) {
			const oneHand = conceptDrills(concept).filter((drill) => !isTwoHand(drill));
			expect(oneHand.length, concept.id).toBeGreaterThanOrEqual(2);
			expect(oneHand.length, concept.id).toBeLessThanOrEqual(3);
			expect(mainTag(concept), concept.id).toBe('harmony');
		}
		const ids = CONCEPTS.map((concept) => concept.id);
		expect(ids.slice(ids.indexOf('voice-leading'), ids.indexOf('voice-leading') + 4)).toEqual([
			'voice-leading',
			'pedal-points-and-drones',
			'tonnetz-moves',
			'tritone-substitution'
		]);
	});

	it('shows that the two dominants share their third and seventh, on the same keys', () => {
		const [g7, dFlat7] = figuresOf(findConcept('tritone-substitution')!).filter((figure) => figure.kind === 'keyboard');
		const midis = (figure: typeof g7) => (figure.kind === 'keyboard' ? figure.notes.map((note) => note.midi) : []);
		const shared = midis(g7).filter((midi) => midis(dFlat7).includes(midi));
		const root = (figure: typeof g7) => (figure.kind === 'keyboard' ? figure.notes.find((note) => note.root)!.midi : 0);
		expect(shared.map((midi) => (midi - root(g7)) % 12)).toEqual([4, 10]);
		expect(shared.map((midi) => (((midi - root(dFlat7)) % 12) + 12) % 12)).toEqual([10, 4]);
	});

	it('plays the pedal as the lowest note of every chord but the last', () => {
		const examples = figuresOf(findConcept('pedal-points-and-drones')!).filter((figure) => figure.kind === 'example');
		for (const example of examples) {
			const lowest = example.steps.slice(0, -1).map((step) => Math.min(...step.notes!));
			expect(new Set(lowest).size, example.title).toBe(1);
		}
	});

	it('moves one note of each chord in the Tonnetz examples, and links to the Tonnetz app', () => {
		const tonnetz = findConcept('tonnetz-moves')!;
		for (const figure of figuresOf(tonnetz)) {
			if (figure.kind !== 'example') continue;
			for (const [i, step] of figure.steps.slice(1).entries()) {
				const before = figure.steps[i].notes!;
				expect(step.notes!.filter((note) => !before.includes(note)).length, figure.title).toBe(1);
			}
		}
		const sites = text(tonnetz)
			.flatMap((paragraph) => textParts(paragraph))
			.flatMap((part) => ('href' in part ? [part.href] : []));
		expect(sites).toEqual(['https://tntz.functionalcomposer.dev']);
	});
});

describe('the form and reading concepts', () => {
	const ids = ['song-sections', 'tension-and-release', 'chord-charts', 'reading-tab'];
	const concepts = ids.map((id) => findConcept(id)!);
	const ideaWords = (concept: Concept) =>
		paragraphs(concept.sections)
			.map((paragraph) => paragraph.text)
			.join(' ')
			.split(/\s+/)
			.filter(Boolean);

	it('keeps each idea to 400 words, with at least one figure', () => {
		for (const concept of concepts) {
			expect(ideaWords(concept).length, concept.id).toBeLessThanOrEqual(400);
			expect(concept.sections.flatMap(sectionFigures).length, concept.id).toBeGreaterThan(0);
		}
	});

	it('gives each its tags and other names, and sits them under Form and Reading, simplest first', () => {
		expect(concepts.map((concept) => concept.tags)).toEqual([
			['form'],
			['form', 'harmony'],
			['reading', 'form'],
			['reading', 'technique']
		]);
		for (const concept of concepts) expect(concept.aka.length, concept.id).toBeGreaterThan(0);
		const at = ids.map((id) => CONCEPTS.findIndex((concept) => concept.id === id));
		expect(at).toEqual(at.toSorted((a, b) => a - b));
		expect(findConcept('tension-and-release')!.buildsOn).toContain('song-sections');
	});

	it('gives only Reading tab drills: three tab drills on guitar', () => {
		for (const concept of concepts.slice(0, 3)) {
			expect(conceptDrills(concept), concept.id).toEqual([]);
			expect(partsOf(concept), concept.id).toEqual([]);
		}
		const drills = conceptDrills(findConcept('reading-tab')!);
		expect(drills.map((drill) => [drill.instrument, drill.settings.type])).toEqual([
			['guitar', 'tab'],
			['guitar', 'tab'],
			['guitar', 'tab']
		]);
	});

	it('writes forms as letters and names no song', () => {
		const tables = findConcept('song-sections')!
			.sections.flatMap(sectionFigures)
			.flatMap((figure) => (figure.kind === 'table' ? figure.rows.map((row) => row[1]) : []));
		expect(tables).toEqual(expect.arrayContaining(['A A A', 'A A B A']));
	});

	it('draws every mark the tab strip can draw, and links each to the concept that teaches it', () => {
		const tab = findConcept('reading-tab')!;
		const notes = [...tab.sections, ...tab.parts.guitar!.sections]
			.flatMap(sectionFigures)
			.flatMap((figure) => (figure.kind === 'tab' ? figure.bars.flat() : []));
		const marks = new Set(
			notes.flatMap((note) =>
				[
					note.stroke,
					note.pluck && 'pluck',
					note.slur,
					note.bend && `bend ${note.bend}`,
					note.vibrato && 'vibrato',
					note.palmMute && 'palm mute',
					note.harmonic && `${note.harmonic} harmonic`
				].filter((mark) => typeof mark === 'string')
			)
		);
		expect([...marks].toSorted()).toEqual(
			[
				'down',
				'up',
				'pluck',
				'hammer',
				'pull',
				'slide',
				'bend half',
				'bend full',
				'vibrato',
				'palm mute',
				'natural harmonic',
				'artificial harmonic',
				'pinch harmonic'
			].toSorted()
		);
		const links = paragraphs(tab.parts.guitar!.sections).flatMap((paragraph) => linkedLessons(paragraph.text));
		expect(links).toEqual(
			expect.arrayContaining([
				'picking-down-and-up',
				'fingerpicking-patterns',
				'hammer-ons-pull-offs-and-slides',
				'bends-and-vibrato',
				'power-chords',
				'natural-harmonics',
				'artificial-harmonics'
			])
		);
	});
});

describe('the symmetric scales and the modes of harmonic and melodic minor', () => {
	const symmetric = findConcept('symmetric-scales')!;
	const modes = findConcept('modes-of-harmonic-and-melodic-minor')!;
	const both = [symmetric, modes];
	const ideaWords = (concept: Concept) =>
		paragraphs(concept.sections)
			.map((paragraph) => paragraph.text)
			.join(' ')
			.split(/\s+/)
			.filter(Boolean);
	const linkedScales = (concept: Concept) =>
		new Set(
			paragraphs(concept.sections)
				.flatMap((paragraph) => textParts(paragraph.text))
				.flatMap((part) =>
					'lookup' in part && part.lookup === 'scales' ? [new URLSearchParams(part.query).get('scale')] : []
				)
		);

	it('keeps each idea to 400 words, with no instrument named and a keyboard figure', () => {
		for (const concept of both) {
			expect(ideaWords(concept).length, concept.id).toBeLessThanOrEqual(400);
			expect(ideaWords(concept).join(' '), concept.id).not.toMatch(
				/\b(guitar|keys|keyboard|piano|pad|drums?|sticks?)\b/i
			);
			expect(concept.sections.flatMap(sectionFigures).some((figure) => figure.kind === 'keyboard')).toBe(true);
		}
	});

	it('sits both under Scales after Modes, and gives them four and six drills on keys and guitar', () => {
		const ids = CONCEPTS.map((concept) => concept.id);
		expect(ids.slice(ids.indexOf('modes'), ids.indexOf('modes') + 3)).toEqual([
			'modes',
			'symmetric-scales',
			'modes-of-harmonic-and-melodic-minor'
		]);
		for (const concept of both) {
			expect(mainTag(concept)).toBe('scales');
			expect(partsOf(concept)).toEqual(['keys', 'guitar']);
		}
		expect(conceptDrills(symmetric)).toHaveLength(4);
		expect(conceptDrills(modes)).toHaveLength(6);
	});

	it('links every scale it names to the Scales page, and the Scales page links each new scale here', () => {
		const groups = (...names: string[]) =>
			(Object.keys(SCALES) as ScaleName[]).filter((scale) => names.includes(SCALES[scale].group));
		const symmetricScales = ['wholeTone', 'halfWholeDiminished', 'wholeHalfDiminished', 'chromatic'];
		expect([...linkedScales(symmetric)].toSorted()).toEqual(symmetricScales.toSorted());
		const minorModes = [
			...groups('harmonicMinor', 'melodicMinor'),
			...groups('symmetric').filter((scale) => !symmetricScales.includes(scale))
		];
		expect([...linkedScales(modes)].toSorted()).toEqual(minorModes.toSorted());
		for (const scale of groups('harmonicMinor', 'melodicMinor', 'symmetric'))
			if (scale !== 'harmonicMinor' && scale !== 'melodicMinor')
				expect([symmetric.id, modes.id], scale).toContain(SCALE_CONCEPTS[scale]);
	});

	it('writes each mode as the notes of its parent scale from another note, with the chord it is played over', () => {
		const tables = modes.sections.flatMap(sectionFigures).filter((figure) => figure.kind === 'table');
		expect(tables).toHaveLength(2);
		for (const table of tables) {
			const parent = new Set(table.rows[0][2].split(' '));
			expect(table.rows).toHaveLength(7);
			for (const [mode, starts, notes, chord] of table.rows) {
				expect(new Set(notes.split(' ')), mode).toEqual(parent);
				expect(notes.split(' ')[0], mode).toBe(starts);
				expect(chord, mode).toMatch(new RegExp(`^${starts}`));
			}
		}
	});

	it('plays each guitar drill in one position, with no position figures', () => {
		for (const concept of both) {
			const guitar = concept.parts.guitar!;
			expect(guitar.sections.flatMap(sectionFigures).filter((figure) => figure.kind === 'fretboard')).toEqual([]);
			for (const drill of guitar.drills) {
				const frets = buildDrill(drill.settings).events.flatMap((event) => (event.tab ? [event.tab.fret] : []));
				expect(Math.max(...frets) - Math.min(...frets), drill.id).toBeLessThanOrEqual(5);
				expect(Math.min(...frets), drill.id).toBeGreaterThan(0);
			}
		}
	});

	it('names notes that belong to the scale in each drill', () => {
		for (const drill of conceptDrills(modes).concat(conceptDrills(symmetric))) {
			if (drill.settings.type !== 'scale') continue;
			const { key, scale } = drill.settings;
			const allowed = new Set(SCALES[scale].intervals.map((interval) => pitchClass(key + interval)));
			for (const event of buildDrill(drill.settings).events)
				for (const midi of event.midi) expect(allowed.has(pitchClass(midi)), drill.id).toBe(true);
		}
	});
});
