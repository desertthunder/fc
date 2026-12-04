import { buildDrill } from '@fc/drills';
import { CHORD_ORDERS, PATTERNS, PROGRESSIONS, RHYTHMS, SCALES } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { COURSE, drillIds, findDrill, findLesson, lessonForWeek } from './index';

const lessons = COURSE.lessons;
const drills = lessons.flatMap((lesson) => lesson.drills);
const settings = drills.map((drill) => drill.settings);

describe('the course', () => {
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
			expect(lesson.sections.flatMap((section) => section.paragraphs).length, lesson.id).toBeGreaterThanOrEqual(2);
		}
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
				lesson.sections.flatMap((section) => section.paragraphs.flatMap((paragraph) => paragraph.cites ?? []))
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
		expect(used(settings.map((s) => (s.type === 'rhythm' ? undefined : s.scale)))).toEqual(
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

	it('maps weeks to lessons, staying on the last one once the course is over', () => {
		expect(lessonForWeek(0).id).toBe('melody-moves');
		expect(lessonForWeek(1).id).toBe('feeling-the-grid');
		expect(lessonForWeek(99).id).toBe(lessons.at(-1)!.id);
		expect(lessonForWeek(-3).id).toBe('melody-moves');
	});

	it('keeps Week 1 as it was in Practice Room', () => {
		const week1 = findLesson('melody-moves')!;
		expect(week1.drills.map((drill) => [drill.title, drill.bpm, drill.settings.type])).toEqual([
			['Sequence down by step', 72, 'scale'],
			['Sequence up by thirds', 72, 'scale'],
			['Chord loop for the melody', 72, 'progression'],
			['Chord tones on strong beats', 66, 'scale']
		]);
	});
});
