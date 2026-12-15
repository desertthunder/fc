import { buildDrill } from '@fc/drills';
import {
	CHORD_ORDERS,
	chordShape,
	PATTERNS,
	pitchClass,
	PROGRESSIONS,
	RHYTHMS,
	SCALES,
	shapeNotes,
	TUNINGS
} from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { figureProblems, figuresOf, paragraphsOf } from '../figures';
import {
	drillIds,
	EVERY_TRACK,
	findDrill,
	findLesson,
	LESSONS,
	lessonNumber,
	prerequisite,
	shownTracks,
	trackOf,
	TRACKS
} from './index';
import type { Lesson, Track } from './types';

const lessons = LESSONS;
const drills = lessons.flatMap((lesson) => lesson.drills);
const settings = drills.map((drill) => drill.settings);

describe('the lessons', () => {
	it('gives every lesson and every drill a unique id', () => {
		expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
		expect(new Set(drills.map((drill) => drill.id)).size).toBe(drills.length);
	});

	it('writes ids in lower case with hyphens, and starts each drill id with its lesson', () => {
		for (const lesson of lessons) {
			expect(lesson.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
			for (const drill of lesson.drills) expect(drill.id).toMatch(new RegExp(`^${lesson.id}/[a-z0-9]+(-[a-z0-9]+)*$`));
		}
	});

	it('can build every drill, at a tempo the app offers', () => {
		for (const drill of drills) {
			expect(buildDrill(drill.settings).events.length, drill.id).toBeGreaterThan(0);
			expect(drill.bpm, drill.id).toBeGreaterThanOrEqual(40);
			expect(drill.bpm, drill.id).toBeLessThanOrEqual(168);
		}
	});

	it('gives every lesson between three and six drills, a title, a summary and some text', () => {
		for (const lesson of lessons) {
			expect(lesson.drills.length, lesson.id).toBeGreaterThanOrEqual(3);
			expect(lesson.drills.length, lesson.id).toBeLessThanOrEqual(6);
			expect(lesson.title && lesson.summary, lesson.id).toBeTruthy();
			expect(lesson.sections[0].heading, lesson.id).toBeUndefined();
			expect(lesson.sections.flatMap(paragraphsOf).length, lesson.id).toBeGreaterThanOrEqual(2);
		}
	});

	it('draws every figure as written, with a caption and a description', () => {
		for (const lesson of lessons)
			for (const figure of lesson.sections.flatMap(figuresOf))
				expect(figureProblems(figure), `${lesson.id}: ${figure.caption}`).toEqual([]);
	});

	it('plays rhythm drills on the pad and everything else on keys', () => {
		for (const drill of drills)
			expect(drill.instrument, drill.id).toBe(drill.settings.type === 'rhythm' ? 'pad' : 'keys');
	});
});

describe('sources', () => {
	it('cites at least one source in every lesson, and uses every source it lists', () => {
		for (const lesson of lessons) {
			const cited = new Set(
				lesson.sections.flatMap((section) => paragraphsOf(section).flatMap((paragraph) => paragraph.cites ?? []))
			);
			expect(cited.size, lesson.id).toBeGreaterThan(0);
			expect([...cited].sort(), lesson.id).toEqual(lesson.sources.map((_, i) => i + 1));
		}
	});

	it('links every source over https and names where it is from', () => {
		for (const source of lessons.flatMap((lesson) => lesson.sources)) {
			expect(source.url).toMatch(/^https:\/\//);
			expect(source.title && source.publisher).toBeTruthy();
		}
	});
});

describe('coverage: everything Practice Room could do', () => {
	const used = <T>(values: (T | undefined)[]) => new Set(values.filter((value) => value !== undefined));

	it('uses every scale', () => {
		expect(used(settings.map((s) => (s.type === 'rhythm' || s.type === 'changes' ? undefined : s.scale)))).toEqual(
			new Set(Object.keys(SCALES))
		);
	});

	it('uses every scale pattern', () => {
		expect(used(settings.map((s) => (s.type === 'scale' ? s.pattern : undefined)))).toEqual(
			new Set(Object.keys(PATTERNS))
		);
	});

	it('uses every progression and both chord orders', () => {
		expect(used(settings.map((s) => (s.type === 'progression' ? s.progression : undefined)))).toEqual(
			new Set(Object.keys(PROGRESSIONS))
		);
		expect(used(settings.map((s) => (s.type === 'chords' ? s.order : undefined)))).toEqual(
			new Set(Object.keys(CHORD_ORDERS))
		);
	});

	it('uses every rhythm except the guitar strum, which waits for guitar', () => {
		const expected = new Set(Object.keys(RHYTHMS).filter((name) => name !== 'strum'));
		expect(used(settings.map((s) => (s.type === 'rhythm' ? s.rhythm : undefined)))).toEqual(expected);
	});

	it('uses both voicings, triads and sevenths, and both note lengths', () => {
		expect(
			used(settings.map((s) => (s.type === 'chords' || s.type === 'progression' ? s.voicing : undefined)))
		).toEqual(new Set(['root', 'led']));
		expect(
			used(settings.map((s) => (s.type === 'chords' || s.type === 'progression' ? s.sevenths : undefined)))
		).toEqual(new Set([true, false]));
		expect(used(settings.map((s) => (s.type === 'scale' ? s.noteLength : undefined)))).toEqual(new Set([1, 0.5]));
	});
});

describe('looking things up', () => {
	it('finds lessons and drills by id', () => {
		expect(findLesson('melody-moves')?.title).toBe('How a melody moves');
		expect(findDrill('melody-moves/sequence-down')?.bpm).toBe(72);
		expect(findLesson('nope')).toBeUndefined();
		expect(findDrill('melody-moves/nope')).toBeUndefined();
		expect(findDrill('nope')).toBeUndefined();
	});

	it('lists the drill ids of a lesson in order', () => {
		expect(drillIds(findLesson('melody-moves')!)).toEqual([
			'melody-moves/sequence-down',
			'melody-moves/sequence-up-thirds',
			'melody-moves/chord-loop',
			'melody-moves/chord-tones'
		]);
	});

	it('keeps the first lesson as it was in Practice Room', () => {
		const first = findLesson('melody-moves')!;
		expect(first.drills.map((drill) => [drill.title, drill.bpm, drill.settings.type])).toEqual([
			['Sequence down by step', 72, 'scale'],
			['Sequence up by thirds', 72, 'scale'],
			['Chord loop for the melody', 72, 'progression'],
			['Chord tones on strong beats', 66, 'scale']
		]);
	});
});

describe('tracks', () => {
	it('has a keys track and a drums and rhythm track', () => {
		expect(TRACKS.map((track) => [track.id, track.title, track.lessons.length])).toEqual([
			['keys', 'Keys', 9],
			['drums', 'Drums and rhythm', 4]
		]);
	});

	it('lists keys, drums and the two guitar tracks, in that order', () => {
		expect(EVERY_TRACK.map((track) => track.title)).toEqual([
			'Keys',
			'Drums and rhythm',
			'Guitar: playing',
			'Guitar: concepts'
		]);
	});

	it('shows only tracks that have lessons', () => {
		expect(TRACKS).toEqual(EVERY_TRACK.filter((track) => track.lessons.length > 0));
		const tracks = EVERY_TRACK.map((track) => ({
			...track,
			lessons: track.id === 'guitar-concepts' ? [] : [lesson()]
		}));
		expect(shownTracks(tracks).map((track) => track.id)).toEqual(['keys', 'drums', 'guitar-playing']);
	});

	it('puts every lesson in exactly one track', () => {
		expect(new Set(LESSONS).size).toBe(LESSONS.length);
		expect(LESSONS).toHaveLength(13);
	});

	it('keeps keys drills in the keys track and pad drills in the drums track', () => {
		for (const track of TRACKS) {
			const instruments = new Set(track.lessons.flatMap((lesson) => lesson.drills.map((drill) => drill.instrument)));
			expect([...instruments], track.id).toEqual([track.id === 'keys' ? 'keys' : 'pad']);
		}
	});

	it('finds the track of a lesson or a drill', () => {
		expect(trackOf('melody-moves')?.id).toBe('keys');
		expect(trackOf('flams-and-drags/flam')?.id).toBe('drums');
		expect(trackOf('nope')).toBeUndefined();
	});

	it('numbers lessons within their track', () => {
		expect(lessonNumber(findLesson('melody-moves')!)).toBe(1);
		expect(lessonNumber(findLesson('feeling-the-grid')!)).toBe(1);
		expect(lessonNumber(findLesson('pentatonic-blues')!)).toBe(9);
		expect(lessonNumber(findLesson('flams-and-drags')!)).toBe(4);
	});
});

const lesson = (id = 'a-lesson', needs?: string): Lesson => ({
	id,
	title: id,
	summary: '',
	sections: [],
	sources: [],
	drills: [],
	needs
});

describe('prerequisite', () => {
	const playing: Track = {
		id: 'guitar-playing',
		title: 'Guitar: playing',
		short: 'playing',
		summary: '',
		lessons: Array.from({ length: 7 }, (_, i) => lesson(`playing-${i + 1}`))
	};
	const concept = lesson('chords-in-a-key-on-guitar', 'playing-7');
	const concepts: Track = { ...playing, id: 'guitar-concepts', short: 'concepts', lessons: [concept] };

	it('names the playing lesson a concepts lesson needs, by its number in its track', () => {
		expect(prerequisite(concept, [playing, concepts])).toEqual({ id: 'playing-7', label: 'Needs playing lesson 7' });
	});

	it('has nothing for a lesson that needs none, or needs one that is not shown', () => {
		expect(prerequisite(playing.lessons[0], [playing, concepts])).toBeUndefined();
		expect(prerequisite(concept, [concepts])).toBeUndefined();
	});
});

describe('strings', () => {
	it('has a guitar and a ukulele shape for every chord a drill plays', () => {
		let chords = 0;
		for (const lesson of LESSONS) {
			for (const drill of lesson.drills) {
				for (const event of buildDrill(drill.settings).events) {
					if (!event.chord) continue;
					chords++;
					for (const instrument of ['guitar', 'ukulele'] as const) {
						const shape = chordShape(instrument, event.chord.root, event.chord.quality);
						const sounded = shapeNotes(TUNINGS[instrument], shape).map(pitchClass);
						expect(sounded.length, `${drill.id} on ${instrument}`).toBeGreaterThanOrEqual(3);
						expect(
							sounded.every((pc) => event.chord?.pitchClasses.includes(pc)),
							`${drill.id} on ${instrument}`
						).toBe(true);
					}
				}
			}
		}
		expect(chords).toBeGreaterThan(0);
	});
});
