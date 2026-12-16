import { buildDrill, drillTuning } from '@fc/drills';
import {
	CHORD_ORDERS,
	HARMONIC_NODES,
	chordShape,
	chordShapes,
	parseChordSymbol,
	noteAt,
	PATTERNS,
	pitchClass,
	PROGRESSIONS,
	RHYTHMS,
	SCALES,
	scalePositions,
	shapeNotes,
	TUNINGS,
	type Tuning
} from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { tabMidi } from '@fc/ui';
import { figureName, figureProblems, figuresOf, paragraphsOf } from '../figures';
import { guitarChordShape } from '../guitar';
import { linkedLessons } from '../lesson-text';
import {
	AM_FORMS,
	C_CHORDS,
	C_FORMS,
	C_LAYOUT,
	chordTones,
	closestShape,
	fretsMoved,
	crossingStart,
	formPlaces,
	formSpan,
	fromTheRoot,
	G_CHORDS,
	G_LAYOUT,
	G_SIXTHS,
	G_THIRDS,
	G_TRIADS,
	HIGH_OCTAVES,
	intervalPlace,
	LOW_OCTAVES,
	LOW_START,
	MAJOR_POSITIONS,
	MINOR_POSITIONS,
	naturalsOn,
	NECK_INTERVALS,
	ONE_FIVE_SIX_FOUR,
	ONE_FOUR_FIVE,
	pairsBroken,
	PENTATONIC_CLIMB,
	PENTATONIC_POSITIONS,
	RELATIVE_POSITIONS,
	rootToRoot,
	sharedPlaces,
	SMALL_F,
	thirds,
	toTheOctave,
	TOP_NAMES,
	triadPlaces,
	TONE_LABELS
} from './guitar-concepts';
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
import {
	BARRE_CHORDS,
	DROP_D_POWER_CHORDS,
	E_MINOR_HARMONICS,
	OCTAVE_SHAPES,
	OPEN_CHORDS,
	PENTATONIC_POSITION,
	POWER_CHORDS,
	TOUCH_CHORDS
} from './guitar-playing';
import type { ChordShape, Lesson, Track } from './types';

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
				expect(figureProblems(figure), `${lesson.id}: ${figureName(figure)}`).toEqual([]);
	});

	it('plays rhythm drills on the pad, every drill of a guitar track on guitar and everything else on keys', () => {
		for (const drill of drills)
			expect(drill.instrument, drill.id).toBe(
				drill.settings.type === 'rhythm' ? 'pad' : trackOf(drill.id)?.id.startsWith('guitar') ? 'guitar' : 'keys'
			);
		for (const type of ['tab', 'changes', 'find'])
			for (const drill of drills.filter((drill) => drill.settings.type === type))
				expect(drill.instrument, drill.id).toBe('guitar');
	});

	it('links only to lessons that are shown', () => {
		let links = 0;
		for (const lesson of lessons)
			for (const paragraph of lesson.sections.flatMap(paragraphsOf))
				for (const id of linkedLessons(paragraph.text)) {
					links++;
					expect(findLesson(id), `${lesson.id} links to ${id}`).toBeDefined();
				}
		expect(links).toBeGreaterThan(0);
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

	// TODO: use every scale once the modes of harmonic and melodic minor and the symmetric scales have lessons.
	it('uses every scale of the major, pentatonic and blues groups, and harmonic and melodic minor', () => {
		const taught = Object.entries(SCALES)
			.filter(
				([name, scale]) => ['major', 'pentatonic'].includes(scale.group) || /^(harmonic|melodic)Minor$/.test(name)
			)
			.map(([name]) => name);
		expect(used(settings.map((s) => ('scale' in s ? s.scale : undefined)))).toEqual(new Set(taught));
	});

	it('uses every scale pattern', () => {
		expect(used(settings.map((s) => (s.type === 'scale' ? s.pattern : undefined)))).toEqual(
			new Set(Object.keys(PATTERNS))
		);
	});

	it('uses every progression except the twelve-bar blues, which waits for its guitar lesson, and both chord orders', () => {
		expect(used(settings.map((s) => (s.type === 'progression' ? s.progression : undefined)))).toEqual(
			new Set(Object.keys(PROGRESSIONS).filter((name) => name !== 'blues'))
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
	it('has a keys track, a drums and rhythm track and both guitar tracks', () => {
		expect(TRACKS.map((track) => [track.id, track.title, track.lessons.length])).toEqual([
			['keys', 'Keys', 9],
			['drums', 'Drums and rhythm', 4],
			['guitar-playing', 'Guitar: playing', 15],
			['guitar-concepts', 'Guitar: concepts', 11]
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
		expect(LESSONS).toHaveLength(39);
	});

	it('keeps keys drills in the keys track, pad drills in the drums track and guitar drills in the guitar tracks', () => {
		const expected = { keys: 'keys', drums: 'pad', 'guitar-playing': 'guitar', 'guitar-concepts': 'guitar' };
		for (const track of TRACKS) {
			const instruments = new Set(track.lessons.flatMap((lesson) => lesson.drills.map((drill) => drill.instrument)));
			expect([...instruments], track.id).toEqual([expected[track.id]]);
		}
	});

	it('finds the track of a lesson or a drill', () => {
		expect(trackOf('melody-moves')?.id).toBe('keys');
		expect(trackOf('flams-and-drags/flam')?.id).toBe('drums');
		expect(trackOf('picking-down-and-up/fifth-position')?.id).toBe('guitar-playing');
		expect(trackOf('intervals-on-the-neck/thirds')?.id).toBe('guitar-concepts');
		expect(trackOf('nope')).toBeUndefined();
	});

	it('numbers lessons within their track', () => {
		expect(lessonNumber(findLesson('melody-moves')!)).toBe(1);
		expect(lessonNumber(findLesson('feeling-the-grid')!)).toBe(1);
		expect(lessonNumber(findLesson('pentatonic-blues')!)).toBe(9);
		expect(lessonNumber(findLesson('flams-and-drags')!)).toBe(4);
		expect(lessonNumber(findLesson('picking-down-and-up')!)).toBe(2);
		expect(lessonNumber(findLesson('intervals-on-the-neck')!)).toBe(2);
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

describe('guitar lessons', () => {
	const guitar = EVERY_TRACK.filter((track) => track.id.startsWith('guitar')).flatMap((track) => track.lessons);

	it('starts at 60 bpm and ends on the first drill again, faster', () => {
		for (const lesson of guitar) {
			const first = lesson.drills[0];
			const last = lesson.drills.at(-1)!;
			expect(first.bpm, lesson.id).toBe(60);
			expect(Math.min(...lesson.drills.map((drill) => drill.bpm)), lesson.id).toBe(60);
			expect(last.settings, lesson.id).toEqual(first.settings);
			expect(last.bpm, lesson.id).toBeGreaterThan(first.bpm);
		}
	});

	it('has three to five drills a lesson', () => {
		for (const lesson of guitar) {
			expect(lesson.drills.length, lesson.id).toBeGreaterThanOrEqual(3);
			expect(lesson.drills.length, lesson.id).toBeLessThanOrEqual(5);
		}
	});

	it('picks down and up in turn wherever the picking lesson marks eighth notes', () => {
		for (const drill of findLesson('picking-down-and-up')!.drills) {
			const events = buildDrill(drill.settings).events;
			expect(
				events.every((event) => event.tab?.stroke),
				drill.id
			).toBe(true);
			for (const event of events) {
				const onBeat = Number.isInteger(event.beat);
				expect(event.tab?.stroke, `${drill.id} at beat ${event.beat}`).toBe(onBeat ? 'down' : 'up');
			}
		}
	});

	it('plays one chord per bar, and changes chord unless the drill is practicing a strum', () => {
		for (const drill of guitar.flatMap((lesson) => lesson.drills)) {
			if (drill.settings.type !== 'changes') continue;
			expect(
				drill.settings.chords.every((change) => (change.bars ?? 1) === 1),
				drill.id
			).toBe(true);
			if (drill.settings.strum) continue;
			expect(new Set(drill.settings.chords.map((change) => change.chord)).size, drill.id).toBeGreaterThan(1);
		}
	});

	it('draws each chord of first chords as the player fingers it, and every chord its drills play', () => {
		const lesson = findLesson('first-chords')!;
		const drawn = lesson.sections
			.flatMap(figuresOf)
			.flatMap((figure) => (figure.kind === 'chords' ? figure.chords : []));
		for (const shape of drawn) {
			const { root, quality } = parseChordSymbol(shape.name);
			const played = guitarChordShape(root, quality);
			expect({ frets: shape.frets, fingers: shape.fingers }, shape.name).toEqual({
				frets: played.frets,
				fingers: played.fingers
			});
		}
		const names = new Set(drawn.map((shape) => shape.name));
		for (const drill of lesson.drills)
			for (const change of drill.settings.type === 'changes' ? drill.settings.chords : [])
				expect(names.has(change.chord), `${drill.id}: ${change.chord}`).toBe(true);
		expect([...names]).toEqual(['Em', 'Am', 'E', 'A', 'D', 'G', 'C']);
	});

	it('strums each strumming drill to a pattern, the three patterns in turn', () => {
		const strums = findLesson('strumming')!.drills.map((drill) =>
			drill.settings.type === 'changes' ? drill.settings.strum : undefined
		);
		expect(strums).toEqual(['onTheBeat', 'downDownUp', 'eightStep', 'onTheBeat']);
	});

	it('strums the sixteenths lesson in sixteenths, then muted, then both', () => {
		const strums = findLesson('sixteenth-strums')!.drills.map((drill) =>
			drill.settings.type === 'changes' ? drill.settings.strum : undefined
		);
		expect(strums).toEqual(['sixteenths', 'mutedTwoAndFour', 'sixteenthsMuted', 'sixteenths']);
	});

	it('draws each power chord as the player fingers it in its tuning, and every chord its drills play', () => {
		const shapes = (chords: Record<string, ChordShape>, tuning: Tuning) => {
			for (const shape of Object.values(chords)) {
				const { root, quality } = parseChordSymbol(shape.name);
				const played = guitarChordShape(root, quality, tuning);
				expect({ frets: shape.frets, fingers: shape.fingers, barre: shape.barre }, shape.name).toEqual({
					frets: played.frets,
					fingers: played.fingers,
					barre: played.barre
				});
			}
		};
		shapes(POWER_CHORDS, TUNINGS.guitar);
		shapes(DROP_D_POWER_CHORDS, TUNINGS.dropD);
		const drawn = findLesson('power-chords')!
			.sections.flatMap(figuresOf)
			.flatMap((figure) => (figure.kind === 'chords' ? figure.chords : []));
		for (const shape of drawn)
			expect([POWER_CHORDS, DROP_D_POWER_CHORDS].some((set) => Object.values(set).includes(shape as never))).toBe(true);
		for (const drill of findLesson('power-chords')!.drills) {
			if (drill.settings.type !== 'changes') continue;
			const set = drill.settings.tuning === 'dropD' ? DROP_D_POWER_CHORDS : POWER_CHORDS;
			for (const change of drill.settings.chords)
				expect(
					change.chord in set && drawn.includes(set[change.chord as keyof typeof set]),
					`${drill.id}: ${change.chord}`
				).toBe(true);
		}
	});

	it('tunes only the drop D drill of the power chords lesson to drop D, and says so in its title', () => {
		const dropped = findLesson('power-chords')!.drills.filter((drill) => drillTuning(drill.settings) === TUNINGS.dropD);
		expect(dropped.map((drill) => drill.id)).toEqual(['power-chords/drop-d']);
		expect(dropped[0].title).toMatch(/^Drop D/);
		const text = findLesson('power-chords')!
			.sections.flatMap(paragraphsOf)
			.map((p) => p.text)
			.join(' ');
		expect(text).toContain('To retune');
		expect(text).toContain('To get back to standard');
	});

	it('palm-mutes the chugs of the palm muting drill and lets the other notes ring', () => {
		const events = buildDrill(findDrill('power-chords/palm-muted-eighths')!.settings).events;
		const muted = events.filter((event) => event.tab?.palmMute);
		expect(muted.length).toBeGreaterThan(0);
		expect(muted.every((event) => event.tab?.string === 6 && event.tab.fret === 0)).toBe(true);
		expect(events.some((event) => !event.tab?.palmMute)).toBe(true);
		expect(events.every((event) => event.tab?.stroke === 'down')).toBe(true);
	});

	it('marks every A of the pentatonic position as a root, and keeps its drills inside the position', () => {
		const lesson = findLesson('minor-pentatonic')!;
		const [board] = lesson.sections.flatMap(figuresOf).filter((figure) => figure.kind === 'fretboard');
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
		for (const drill of lesson.drills)
			for (const event of buildDrill(drill.settings).events)
				expect(places.has(`${event.tab?.string}:${event.tab?.fret}`), drill.id).toBe(true);
	});

	it('practices each slur on one string, then all of them inside the position', () => {
		const slurs = findLesson('hammer-ons-pull-offs-and-slides')!.drills.map(
			(drill) => new Set(buildDrill(drill.settings).events.flatMap((event) => event.tab?.slur ?? []))
		);
		expect(slurs.map((set) => [...set])).toEqual([['hammer'], ['pull'], ['slide'], ['pull', 'hammer'], ['hammer']]);
		for (const drill of findLesson('hammer-ons-pull-offs-and-slides')!.drills) {
			const events = buildDrill(drill.settings).events;
			for (const event of events) expect(Boolean(event.tab?.stroke), drill.id).toBe(!event.tab?.slurredFrom);
		}
	});

	it('plays the target of every bend fretted just before the bend', () => {
		const lesson = findLesson('bends-and-vibrato')!;
		let bends = 0;
		for (const drill of lesson.drills) {
			const events = buildDrill(drill.settings).events;
			events.forEach((event, i) => {
				if (!event.tab?.bend) return;
				bends++;
				const before = events[i - 1];
				expect(before?.tab?.bend, `${drill.id} at beat ${event.beat}`).toBeUndefined();
				expect(before?.tab?.string, `${drill.id} at beat ${event.beat}`).toBe(event.tab.string);
				expect(before?.midi[0], `${drill.id} at beat ${event.beat}`).toBe(event.tab.bendTo);
			});
		}
		expect(bends).toBeGreaterThan(0);
		const kinds = lesson.drills.map((drill) =>
			buildDrill(drill.settings).events.some((event) => event.tab?.vibrato && !event.tab.bend)
		);
		expect(kinds).toEqual([false, false, false, true, false]);
	});

	it('draws each barre chord as the player holds it, and holds every chord of its drills in the E or A form', () => {
		const lesson = findLesson('barre-chords')!;
		const drawn = lesson.sections
			.flatMap(figuresOf)
			.flatMap((figure) => (figure.kind === 'chords' ? figure.chords : []));
		expect(drawn).toEqual(Object.values(BARRE_CHORDS));
		const formOf = (shape: ChordShape) => {
			const { root, quality } = parseChordSymbol(shape.name);
			return chordShapes('guitar', root, quality).find(
				(one) =>
					JSON.stringify([one.frets, one.fingers, one.barre]) ===
					JSON.stringify([shape.frets, shape.fingers, shape.barre])
			)?.form;
		};
		expect(drawn.map(formOf)).toEqual(['E', 'E', 'A', 'A', 'E', 'A', 'A']);
		for (const drill of lesson.drills) {
			const events = buildDrill(drill.settings).events;
			for (const event of events) expect(event.shape?.barre, `${drill.id}: ${event.label}`).toBeDefined();
			for (const change of drill.settings.type === 'changes' ? drill.settings.chords : [])
				expect(['E', 'A'], drill.id).toContain(change.form);
		}
	});

	it('says where the index finger lies on a barre and which string most often buzzes', () => {
		const text = findLesson('barre-chords')!
			.sections.flatMap(paragraphsOf)
			.map((p) => p.text)
			.join(' ');
		expect(text).toContain('just behind the fret wire');
		expect(text).toContain('most often buzzes or goes dead is the B string');
	});

	it('plays every octave as a root and the note two strings over and twelve semitones up, struck down', () => {
		const lesson = findLesson('octaves-and-tremolo-picking')!;
		const octaves = lesson.drills.filter((drill) => drill.id.split('/')[1].includes('octaves'));
		expect(octaves.map((drill) => drill.id.split('/')[1])).toEqual([
			'octaves-along-strings',
			'melody-in-octaves',
			'octaves-along-strings-faster'
		]);
		for (const drill of octaves) {
			for (const event of buildDrill(drill.settings).events) {
				expect(event.tab?.with, drill.id).toEqual([{ string: event.tab!.string - 2, fret: event.tab!.fret + 2 }]);
				expect(event.midi[1] - event.midi[0], drill.id).toBe(12);
				expect(event.tab?.stroke, drill.id).toBe('down');
			}
		}
		const strings = new Set(
			octaves[0].settings.type === 'tab' ? octaves[0].settings.notes.map((n) => 'string' in n && n.string) : []
		);
		expect([...strings]).toEqual([6, 5]);
	});

	it('shows the string between an octave as muted by finger 1', () => {
		const lesson = findLesson('octaves-and-tremolo-picking')!;
		for (const shape of Object.values(OCTAVE_SHAPES)) {
			const root = shape.frets.findIndex((fret) => fret !== null);
			expect(shape.fingers[root]).toBe(1);
			expect(shape.frets[root + 1]).toBeNull();
			expect(shape.frets[root + 2]).toBe(shape.frets[root]! + 2);
		}
		const [figure] = lesson.sections.flatMap(figuresOf).filter((one) => one.kind === 'chords');
		expect(figure?.kind === 'chords' && figure.note).toContain('Finger 1');
		expect(figure?.description).toContain('muted by the underside of finger 1');
	});

	it('tremolo picks sixteenths down and up on one string, then faster', () => {
		const lesson = findLesson('octaves-and-tremolo-picking')!;
		const tremolo = lesson.drills.filter((drill) => drill.id.split('/')[1].startsWith('tremolo'));
		expect(tremolo.map((drill) => drill.bpm)).toEqual([60, 70]);
		for (const drill of tremolo) {
			const events = buildDrill(drill.settings).events;
			expect(new Set(events.map((event) => event.tab?.string)).size, drill.id).toBe(1);
			events.forEach((event, i) => {
				expect(event.duration, drill.id).toBe(0.25);
				expect(event.tab?.stroke, drill.id).toBe(i % 2 === 0 ? 'down' : 'up');
			});
		}
	});

	it('plays the same notes in the first two drills of picking across strings, picked alternate then economy', () => {
		const [alternate, economy] = findLesson('picking-across-strings')!.drills.map(
			(drill) => buildDrill(drill.settings).events
		);
		const places = (events: typeof alternate) => events.map((event) => [event.tab?.string, event.tab?.fret]);
		expect(places(economy)).toEqual(places(alternate));
		const strokes = (events: typeof alternate) => events.map((event) => event.tab?.stroke);
		expect(strokes(alternate)).not.toEqual(strokes(economy));
		alternate.forEach((event, i) => expect(event.tab?.stroke).toBe(i % 2 === 0 ? 'down' : 'up'));
		// Economy picking alternates on a string and keeps the stroke it ends a string with when the line moves on.
		economy.forEach((event, i) => {
			const before = economy[i - 1]?.tab;
			if (!before || !event.tab) return;
			const crossed = before.string !== event.tab.string;
			const towardFloor = event.tab.string < before.string;
			if (crossed) expect(event.tab.stroke, `note ${i + 1}`).toBe(towardFloor ? 'down' : 'up');
			else expect(event.tab.stroke, `note ${i + 1}`).not.toBe(before.stroke);
		});
	});

	it('plays the string skipping drill in fours on two strings with one between', () => {
		const drill = findLesson('picking-across-strings')!.drills.find((one) => one.id.endsWith('/string-skipping'))!;
		const strings = buildDrill(drill.settings).events.map((event) => event.tab!.string);
		for (let i = 0; i < strings.length; i += 4) {
			const [a, b, c, d] = strings.slice(i, i + 4);
			expect([Math.abs(a - b), c, d], `notes ${i + 1} to ${i + 4}`).toEqual([2, a, b]);
		}
	});

	it('picks every note of the arpeggio drill from the chord held in its bar', () => {
		const drill = findLesson('picking-across-strings')!.drills.find((one) => one.id.endsWith('/arpeggios'))!;
		const held = [OPEN_CHORDS.Em, OPEN_CHORDS.C];
		for (const event of buildDrill(drill.settings).events) {
			const shape = held[Math.floor(event.beat / 4) % 2];
			expect(shape.frets[6 - event.tab!.string], `beat ${event.beat}`).toBe(event.tab!.fret);
		}
	});

	it('fingerpicks with the thumb on strings 6 to 4 and i, m and a on strings 3, 2 and 1, with no pick strokes', () => {
		const lesson = findLesson('fingerpicking-patterns')!;
		const strings = { p: [4, 5, 6], i: [3], m: [2], a: [1] };
		for (const drill of lesson.drills) {
			for (const event of buildDrill(drill.settings).events) {
				expect(event.tab?.stroke, drill.id).toBeUndefined();
				expect(strings[event.tab!.pluck!], drill.id).toContain(event.tab!.string);
			}
		}
	});

	it('plays the thumb on beats 1 and 3 of every fingerpicking drill, and on every beat with an alternating thumb', () => {
		for (const drill of findLesson('fingerpicking-patterns')!.drills) {
			const every = drill.id.endsWith('/alternating-thumb');
			for (const event of buildDrill(drill.settings).events) {
				const thumb = every ? Number.isInteger(event.beat) : event.beat % 2 === 0;
				if (thumb) expect(event.tab?.pluck, `${drill.id} beat ${event.beat}`).toBe('p');
			}
		}
	});

	it('changes chord every bar in the fingerpicking pattern drills, and keeps the pattern', () => {
		const lesson = findLesson('fingerpicking-patterns')!;
		for (const drill of lesson.drills.slice(1, 3)) {
			const events = buildDrill(drill.settings).events;
			const bars = [0, 1].map((bar) => events.filter((event) => Math.floor(event.beat / 4) === bar));
			expect(bars[0].map((event) => event.tab?.pluck)).toEqual(bars[1].map((event) => event.tab?.pluck));
			expect(bars[0].map((event) => event.tab?.fret)).not.toEqual(bars[1].map((event) => event.tab?.fret));
		}
	});

	it('tables every natural harmonic node with the parts the string rings in and its interval', () => {
		const lesson = findLesson('natural-harmonics')!;
		const table = lesson.sections.flatMap(figuresOf).find((figure) => figure.kind === 'table')!;
		expect(table.head).toEqual(['Fret', 'The string rings in', 'Above the open string']);
		const intervals: Record<number, string> = {
			12: 'An octave',
			19: 'An octave and a fifth',
			24: 'Two octaves',
			28: 'Two octaves and a major third'
		};
		for (const node of HARMONIC_NODES) {
			const row = table.rows.find((cells) => cells[0].split(/,? and |, /).includes(String(node.fret)));
			expect(row, `fret ${node.fret}`).toEqual([row![0], `${node.parts} parts`, intervals[node.above]]);
		}
	});

	it('says natural harmonics are the violinist’s, and calls fret 12 on strings 3, 2 and 1 an E minor chord', () => {
		const text = findLesson('natural-harmonics')!
			.sections.flatMap(paragraphsOf)
			.map((p) => p.text)
			.join(' ');
		expect(text).toContain('same harmonics a violinist plays, at the same fractions of the string');
		expect(text).toContain('strings 3, 2 and 1 over fret 12');
		expect(text).toContain('an E minor chord');
		const sounded = E_MINOR_HARMONICS.map((note) => pitchClass(tabMidi(note)));
		const em = parseChordSymbol('Em');
		expect(new Set(sounded)).toEqual(new Set([0, 3, 7].map((interval) => (em.root + interval) % 12)));
	});

	it('plays only natural harmonics at frets 12, 7 and 5 in the natural harmonics drills', () => {
		for (const drill of findLesson('natural-harmonics')!.drills) {
			for (const event of buildDrill(drill.settings).events) {
				expect(event.tab?.harmonic, drill.id).toBe('natural');
				expect([12, 7, 5], drill.id).toContain(event.tab!.fret);
			}
		}
	});

	it('touches each note of the held G and C shapes twelve frets higher, plucked with the thumb', () => {
		const lesson = findLesson('artificial-harmonics')!;
		const drawn = lesson.sections
			.flatMap(figuresOf)
			.flatMap((figure) => (figure.kind === 'chords' ? figure.chords : []));
		expect(drawn).toEqual(Object.values(TOUCH_CHORDS));
		for (const drill of [lesson.drills[0], lesson.drills[2]]) {
			for (const event of buildDrill(drill.settings).events) {
				const { string, fret, harmonic, touch, pluck } = event.tab!;
				const held = Math.floor(event.beat / 4) % 2 === 0 ? TOUCH_CHORDS.G : TOUCH_CHORDS.C;
				expect(held.frets[6 - string], `beat ${event.beat}`).toBe(fret);
				expect([harmonic, touch, pluck]).toEqual(['artificial', fret + 12, 'p']);
			}
		}
	});

	it('pinches one held note with vibrato in the pinch drill', () => {
		const events = buildDrill(findDrill('artificial-harmonics/pinch')!.settings).events;
		expect(events).toHaveLength(4);
		for (const event of events)
			expect(event.tab).toMatchObject({ string: 3, fret: 7, harmonic: 'pinch', vibrato: true });
	});

	it('gives each harmonics lesson three drills', () => {
		for (const id of ['natural-harmonics', 'artificial-harmonics']) expect(findLesson(id)!.drills).toHaveLength(3);
	});

	it('says the stroke marks are the down-bow and up-bow signs', () => {
		const text = findLesson('picking-down-and-up')!
			.sections.flatMap(paragraphsOf)
			.map((p) => p.text);
		expect(text.some((paragraph) => paragraph.includes('down-bow and up-bow'))).toBe(true);
	});
});

describe('guitar concepts lessons', () => {
	const [
		chordsInAKey,
		intervals,
		notes,
		building,
		fiveShapes,
		pentatonic,
		major,
		minor,
		sevenChords,
		triads,
		thirdsAndSixths
	] = EVERY_TRACK.find((track) => track.id === 'guitar-concepts')!.lessons;

	it('names the playing lesson each one needs', () => {
		expect(prerequisite(chordsInAKey)).toEqual({ id: 'strumming', label: 'Needs playing lesson 4' });
		expect(prerequisite(intervals)).toEqual({ id: 'picking-down-and-up', label: 'Needs playing lesson 2' });
		expect(prerequisite(notes)).toEqual({ id: 'picking-down-and-up', label: 'Needs playing lesson 2' });
		expect(prerequisite(building)).toEqual({ id: 'first-chords', label: 'Needs playing lesson 3' });
		expect(prerequisite(fiveShapes)).toEqual({ id: 'barre-chords', label: 'Needs playing lesson 10' });
		for (const lesson of [pentatonic, major, minor])
			expect(prerequisite(lesson), lesson.id).toEqual({ id: 'minor-pentatonic', label: 'Needs playing lesson 7' });
		expect(prerequisite(sevenChords)).toEqual({ id: 'barre-chords', label: 'Needs playing lesson 10' });
		expect(prerequisite(triads)).toEqual({ id: 'barre-chords', label: 'Needs playing lesson 10' });
		expect(prerequisite(thirdsAndSixths)).toEqual({ id: 'minor-pentatonic', label: 'Needs playing lesson 7' });
	});

	it('links chords in a key on guitar to the keys lesson that explains it', () => {
		const links = chordsInAKey.sections.flatMap(paragraphsOf).flatMap((paragraph) => linkedLessons(paragraph.text));
		expect(links).toEqual(['chords-in-a-key']);
		expect(trackOf('chords-in-a-key')?.id).toBe('keys');
	});

	it('plays I IV V I and I V vi IV in G, then in C, and draws every chord they play', () => {
		const played = chordsInAKey.drills.map((drill) =>
			buildDrill(drill.settings)
				.events.slice(0, 4)
				.map((event) => `${event.label} ${event.detail}`)
				.join(', ')
		);
		expect(played.slice(0, 4)).toEqual([
			'G I, C IV, D V, G I',
			'G I, D V, Em vi, C IV',
			'C I, F IV, G V, C I',
			'C I, G V, Am vi, F IV'
		]);
		const drawn = new Set(
			chordsInAKey.sections.flatMap(figuresOf).flatMap((figure) => (figure.kind === 'chords' ? figure.chords : []))
		);
		for (const shape of drawn) {
			if (shape === SMALL_F) continue;
			const { root, quality } = parseChordSymbol(shape.name);
			expect(shape, shape.name).toMatchObject({ frets: guitarChordShape(root, quality).frets });
		}
		expect([...drawn].map((shape) => shape.name).sort()).toEqual(['Am', 'C', 'D', 'Em', 'F', 'G']);
	});

	it('draws F as the top four strings of the barre F the player shows', () => {
		const barre = guitarChordShape(5, '');
		expect(barre.barre).toBeDefined();
		expect(SMALL_F.frets.slice(2)).toEqual(barre.frets.slice(2));
		expect(SMALL_F.frets.slice(0, 2)).toEqual([null, null]);
	});

	it('draws each interval with its shape across the B string one fret higher, beside it', () => {
		const figures = intervals.sections.flatMap(figuresOf);
		expect(figures).toHaveLength(NECK_INTERVALS.length);
		for (const [i, { semitones }] of NECK_INTERVALS.entries()) {
			const figure = figures[i];
			const low = intervalPlace(LOW_START, semitones);
			const cross = crossingStart(semitones);
			const crossed = intervalPlace(cross, semitones);
			expect(crossed.fret - cross.fret, `${semitones}`).toBe(low.fret - LOW_START.fret + 1);
			expect(figure.kind === 'fretboard' && figure.dots.length, `${semitones}`).toBe(4);
			for (const [start, end] of [
				[LOW_START, low],
				[cross, crossed]
			]) {
				const pitch = (place: { string: number; fret: number }) => TUNINGS.guitar.strings[place.string] + place.fret;
				expect(pitch(end) - pitch(start), `${semitones}`).toBe(semitones);
			}
		}
	});

	it('asks every interval question it writes, on the strings it names', () => {
		for (const drill of intervals.drills) {
			if (drill.settings.type !== 'find') throw new Error(`${drill.id} is not a find drill`);
			expect(buildDrill(drill.settings).events, drill.id).toHaveLength(drill.settings.find.length);
		}
		const across = intervals.drills.find((drill) => drill.id.endsWith('across-the-b-string'))!;
		if (across.settings.type !== 'find') throw new Error('not a find drill');
		for (const question of across.settings.find) {
			expect('from' in question && question.from.string, across.id).toBeGreaterThanOrEqual(3);
			expect(question.string, across.id).toBe(2);
		}
	});
	it('asks the natural notes of notes on the neck one a bar, the name on beat 1 and the place on beat 3', () => {
		for (const drill of notes.drills) {
			if (drill.settings.type !== 'find') throw new Error(`${drill.id} is not a find drill`);
			expect(drill.settings.accidentals, drill.id).toBeUndefined();
			const events = buildDrill(drill.settings).events;
			expect(events, drill.id).toHaveLength(drill.settings.find.length);
			for (const [bar, event] of events.entries()) {
				expect(event.beat, drill.id).toBe(bar * 4 + 2);
				expect(event.label, drill.id).toMatch(/^[A-G]$/);
				expect(event.find?.from, drill.id).toBeUndefined();
			}
		}
	});

	it('draws the natural notes of strings 6 and 5 to fret 12 and asks on them first', () => {
		expect(naturalsOn(0).map(({ name, fret }) => `${name}${fret}`)).toEqual([
			'E0',
			'F1',
			'G3',
			'A5',
			'B7',
			'C8',
			'D10',
			'E12'
		]);
		expect(naturalsOn(1).map(({ name, fret }) => `${name}${fret}`)).toEqual([
			'A0',
			'B2',
			'C3',
			'D5',
			'E7',
			'F8',
			'G10',
			'A12'
		]);
		const strings = notes.drills.map((drill) =>
			drill.settings.type === 'find' ? [...new Set(drill.settings.find.map((question) => question.string))] : []
		);
		expect(strings).toEqual([[6], [5], [4, 3], [2, 1], [6]]);
	});

	it('draws octaves two frets higher from strings 6 and 5 and three frets higher from strings 4 and 3', () => {
		const pitch = ({ string, fret }: { string: number; fret: number }) => TUNINGS.guitar.strings[string] + fret;
		for (const [figure, frets] of [
			[LOW_OCTAVES, 2],
			[HIGH_OCTAVES, 3]
		] as const) {
			const [from1, to1, from2, to2] = figure.dots;
			for (const [from, to] of [
				[from1, to1],
				[from2, to2]
			]) {
				expect(to.string - from.string).toBe(2);
				expect(to.fret - from.fret).toBe(frets);
				expect(pitch(to) - pitch(from)).toBe(12);
				expect(to.label).toBe(from.label);
			}
		}
	});

	it('asks each octave question where its octave shape reaches it from two strings lower', () => {
		for (const drill of notes.drills.slice(2, 4)) {
			for (const event of buildDrill(drill.settings).events) {
				const find = event.find!;
				const shift = find.string >= 3 ? 2 : 3;
				expect(
					find.frets.some((fret) => fret - shift >= 0),
					`${drill.id}: ${event.label} on string ${find.string}`
				).toBe(true);
			}
		}
	});

	it('labels every dot of every chord in how a chord is built as its root, third or fifth', () => {
		const figures = building.sections.flatMap(figuresOf);
		expect(figures.length).toBeGreaterThan(0);
		for (const figure of figures) {
			if (figure.kind !== 'fretboard') throw new Error(`${figureName(figure)} is not a fretboard`);
			const name = figure.description.split(' ')[0];
			const { root, quality } = parseChordSymbol(name);
			const third = quality === 'm' ? 3 : 4;
			const expected: Record<number, string> = { 0: 'R', [third]: '3', 7: '5' };
			for (const dot of figure.dots) {
				const interval = pitchClass(TUNINGS.guitar.strings[dot.string] + dot.fret - root);
				expect(dot.label, `${name} string ${dot.string}`).toBe(expected[interval]);
				expect(dot.role === 'root', `${name} string ${dot.string}`).toBe(dot.label === TONE_LABELS.root);
			}
			const shape = guitarChordShape(root, quality);
			const sounded = shape.frets.filter((fret) => fret !== null).length;
			expect(figure.dots, name).toHaveLength(sounded);
		}
	});

	it('moves only the third, by one fret, from E to Em and from A to Am', () => {
		for (const [major, minor] of [
			[OPEN_CHORDS.E, OPEN_CHORDS.Em],
			[OPEN_CHORDS.A, OPEN_CHORDS.Am]
		]) {
			const moved = major.frets.flatMap((fret, string) => (fret === minor.frets[string] ? [] : [string]));
			expect(moved, major.name).toHaveLength(1);
			const [string] = moved;
			expect(major.frets[string]! - minor.frets[string]!, major.name).toBe(1);
			expect(chordTones(major).find((tone) => tone.string === string)?.tone, major.name).toBe('third');
			expect(chordTones(minor).find((tone) => tone.string === string)?.tone, minor.name).toBe('third');
		}
	});

	const placeKey = ({ string, fret }: { string: number; fret: number }) => `${string}:${fret}`;
	const fretboards = (lesson: Lesson) =>
		lesson.sections.flatMap(figuresOf).flatMap((figure) => (figure.kind === 'fretboard' ? [figure] : []));

	it('brackets each form of C major in order up the neck, where neighbors meet on the notes they share', () => {
		const [figure] = fretboards(fiveShapes);
		expect(figure.spans?.map((span) => span.label)).toEqual(['C form', 'A form', 'G form', 'E form', 'D form']);
		expect(figure.spans?.map(({ from, to }) => ({ from, to }))).toEqual(C_FORMS.map(({ shape }) => formSpan(shape)));
		const dots = new Set(figure.dots.map(placeKey));
		for (const { form, shape } of C_FORMS) {
			for (const place of formPlaces(shape)) expect(dots.has(placeKey(place)), `${form} form`).toBe(true);
		}
		for (const dot of figure.dots) {
			const isC = pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret)) === 0;
			expect(dot.role, placeKey(dot)).toBe(isC ? 'root' : 'tone');
		}
		C_FORMS.slice(1).forEach(({ shape }, i) => {
			const previous = C_FORMS[i].shape;
			const shared = sharedPlaces(previous, shape);
			expect(shared.length, `${C_FORMS[i].form} to ${C_FORMS[i + 1].form}`).toBeGreaterThan(0);
			for (const place of shared) expect(place.fret).toBe(formSpan(previous).to);
			expect(formSpan(shape).from).toBe(formSpan(previous).to);
		});
		const drawn = fiveShapes.sections.flatMap(figuresOf).flatMap((one) => (one.kind === 'chords' ? one.chords : []));
		expect(drawn.map((chord) => chord.frets)).toEqual(C_FORMS.map(({ shape }) => shape.frets));
	});

	it('holds C, then Am, in each form in CAGED order, a bar a form', () => {
		const [up, down, minor, faster] = fiveShapes.drills;
		const formsOf = (drill: (typeof fiveShapes.drills)[number]) =>
			buildDrill(drill.settings)
				.events.map((event) => `${event.label} ${event.shape?.form}`)
				.slice(0, 5);
		expect(formsOf(up)).toEqual(['C C', 'C A', 'C G', 'C E', 'C D']);
		expect(formsOf(down)).toEqual(['C D', 'C E', 'C G', 'C A', 'C C']);
		expect(formsOf(minor)).toEqual(['Am A', 'Am G', 'Am E', 'Am D', 'Am C']);
		expect(AM_FORMS.map(({ form }) => form)).toEqual(['A', 'G', 'E', 'D', 'C']);
		expect(faster.settings).toEqual(up.settings);
	});

	it('draws each position on the chord form it sits on, with every root as a square', () => {
		for (const [lesson, positions, root] of [
			[pentatonic, PENTATONIC_POSITIONS, 9],
			[major, MAJOR_POSITIONS, 7]
		] as const) {
			const drawn = fretboards(lesson).filter((figure) => figure.caption.startsWith('Position '));
			expect(drawn, lesson.id).toHaveLength(5);
			drawn.forEach((figure, i) => {
				const { position, chord } = positions[i];
				expect(figure.caption, lesson.id).toContain(`on the ${position.form} form`);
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

	it('uses the five CAGED positions, never three notes on every string', () => {
		expect(PENTATONIC_POSITIONS.map(({ position }) => position)).toEqual(
			scalePositions(TUNINGS.guitar, 9, 'minorPentatonic')
		);
		expect(MAJOR_POSITIONS.map(({ position }) => position)).toEqual(scalePositions(TUNINGS.guitar, 7, 'major'));
		for (const { position } of MAJOR_POSITIONS) {
			const perString = [0, 1, 2, 3, 4, 5].map((string) => position.places.filter((p) => p.string === string).length);
			expect(perString.filter((count) => count === 3).length, position.form).toBeLessThan(6);
		}
	});

	it('joins each pentatonic position to the next on the top note of every string', () => {
		PENTATONIC_POSITIONS.slice(1).forEach(({ position }, i) => {
			const previous = PENTATONIC_POSITIONS[i].position;
			for (let string = 0; string < 6; string++) {
				const top = Math.max(...previous.places.filter((p) => p.string === string).map((p) => p.fret));
				const bottom = Math.min(...position.places.filter((p) => p.string === string).map((p) => p.fret));
				expect(bottom, `positions ${i + 1} and ${i + 2}, string index ${string}`).toBe(top);
			}
		});
	});

	it('keeps the position drills inside their positions, and climbs one scale note at a time', () => {
		for (const [lesson, positions] of [
			[pentatonic, PENTATONIC_POSITIONS],
			[major, MAJOR_POSITIONS]
		] as const) {
			const inside = new Set(positions.flatMap(({ position }) => position.places.map(placeKey)));
			for (const drill of lesson.drills) {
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

	it('plays thirds a skipped note apart, up one position and down the next', () => {
		const [position] = MAJOR_POSITIONS.map(({ position }) => position);
		const up = thirds(position).map(({ string, fret }) => noteAt(TUNINGS.guitar, 6 - string, fret));
		const steps = position.places.map((p) => p.note);
		for (let i = 0; i < up.length; i += 2) {
			expect(steps.indexOf(up[i + 1]) - steps.indexOf(up[i])).toBe(2);
		}
		const pairs = Array.from({ length: up.length / 2 }, (_, i) => thirds(position).slice(2 * i, 2 * i + 2));
		expect(thirds(position, true)).toEqual(pairs.reverse().flatMap(([low, high]) => [high, low]));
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

	it('finds every position of A minor among the positions of C major, form by form', () => {
		expect(RELATIVE_POSITIONS.map(({ minor, major }) => `${minor.form} ${major.form}`)).toEqual([
			'E G',
			'D E',
			'C D',
			'A C',
			'G A'
		]);
		const caged = ['C', 'A', 'G', 'E', 'D'];
		for (const { minor, major } of RELATIVE_POSITIONS)
			expect((caged.indexOf(major.form) + 1) % 5, `${major.form} with ${minor.form}`).toBe(caged.indexOf(minor.form));
		for (const { minor, major } of RELATIVE_POSITIONS)
			expect(new Set(minor.places.map((p) => pitchClass(p.note)))).toEqual(
				new Set(major.places.map((p) => pitchClass(p.note)))
			);
	});

	it('plays the pentatonic and then the natural minor, then C major and A minor root to root, in one position', () => {
		const [both, , relative, faster] = minor.drills;
		const inside = new Set(MINOR_POSITIONS[0].places.map(placeKey));
		for (const drill of minor.drills)
			for (const event of buildDrill(drill.settings).events) {
				if (!event.tab) throw new Error(`${drill.id} is not a tab drill`);
				expect(inside.has(placeKey({ string: 6 - event.tab.string, fret: event.tab.fret })), drill.id).toBe(true);
			}
		const pcs = (drill: Lesson['drills'][number]) =>
			buildDrill(drill.settings).events.map((event) => pitchClass(event.midi[0]));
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

	it('puts I, ii and iii on one string and IV, V and vi at the same three frets on the next', () => {
		for (const [chords, layout] of [
			[G_CHORDS, G_LAYOUT],
			[C_CHORDS, C_LAYOUT]
		] as const) {
			const [one, two, three, four, five, six, seven] = chords;
			const other = 1 - layout.string;
			for (const chord of [one, two, three, seven]) expect(chord.root.string, chord.symbol).toBe(layout.string);
			for (const chord of [four, five, six]) expect(chord.root.string, chord.symbol).toBe(other);
			expect([two.root.fret, three.root.fret]).toEqual([one.root.fret + 2, one.root.fret + 4]);
			expect(seven.root.fret).toBe(one.root.fret - 1);
			const shift = layout.string === 0 ? 0 : -2;
			expect([four, five, six].map((chord) => chord.root.fret)).toEqual(
				[0, 2, 4].map((up) => one.root.fret + up + shift)
			);
			for (const chord of chords) {
				expect(chord.form, chord.symbol).toBe(chord.root.string === 0 ? 'E' : 'A');
				expect(noteAt(TUNINGS.guitar, chord.root.string, chord.root.fret) % 12, chord.symbol).toBe(
					parseChordSymbol(chord.symbol).root
				);
			}
		}
		expect(G_CHORDS.map((chord) => `${chord.numeral} ${chord.symbol} ${chord.root.fret}`)).toEqual([
			'I G 3',
			'ii Am 5',
			'iii Bm 7',
			'IV C 3',
			'V D 5',
			'vi Em 7',
			'vii° F♯° 2'
		]);
	});

	it('marks each root by its numeral, and draws every chord of G as its drills hold it', () => {
		const [gRoots, cRoots] = fretboards(sevenChords);
		for (const [figure, chords] of [
			[gRoots, G_CHORDS],
			[cRoots, C_CHORDS]
		] as const) {
			expect(figure.dots.map((dot) => dot.label)).toEqual(chords.map((chord) => chord.numeral));
			expect(figure.dots.map((dot) => dot.role)).toEqual(['root', 'scale', 'scale', 'tone', 'tone', 'scale', 'scale']);
		}
		const [up] = sevenChords.drills;
		const held = buildDrill(up.settings).events.slice(0, 7);
		const drawn = sevenChords.sections.flatMap(figuresOf).flatMap((one) => (one.kind === 'chords' ? one.chords : []));
		expect(held.map((event) => event.shape?.frets)).toEqual(drawn.map((chord) => chord.frets));
		expect(held.map((event) => event.label)).toEqual(G_CHORDS.map((chord) => chord.symbol));
	});

	it('goes up the scale in G and in C, then around the circle in G', () => {
		const [g, c, circle, faster] = sevenChords.drills;
		const chordsOf = (drill: Lesson['drills'][number]) =>
			buildDrill(drill.settings)
				.events.slice(0, 8)
				.map((event) => event.label);
		expect(chordsOf(g)).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°', 'G']);
		expect(chordsOf(c)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°', 'C']);
		expect(chordsOf(circle)).toEqual(['G', 'C', 'F♯°', 'Bm', 'Em', 'Am', 'D', 'G']);
		expect(faster.settings).toEqual(g.settings);
	});

	it('links the seven chords lesson to the keys lesson on chords in a key', () => {
		const links = sevenChords.sections.flatMap(paragraphsOf).flatMap((paragraph) => linkedLessons(paragraph.text));
		expect(links).toContain('chords-in-a-key');
		expect(trackOf('chords-in-a-key')?.id).toBe('keys');
	});

	const triadNotes = (shape: (typeof G_TRIADS)[number]) =>
		shape.places.map((place) => noteAt(TUNINGS.guitar, place.string, place.fret));
	const struck = (drill: Lesson['drills'][number]) =>
		buildDrill(drill.settings).events.map((event) =>
			event.midi
				.map(pitchClass)
				.sort((a, b) => a - b)
				.join(' ')
		);

	it('finds each shape of a triad on strings 3, 2 and 1, named by the chord note on string 1', () => {
		expect(G_TRIADS.map((shape) => shape.places.map((place) => place.fret))).toEqual([
			[4, 3, 3],
			[7, 8, 7],
			[12, 12, 10]
		]);
		expect(G_TRIADS.map((shape) => shape.top)).toEqual(['root', 'third', 'fifth']);
		for (const symbol of ['G', 'C', 'D', 'Em']) {
			const { root, quality } = parseChordSymbol(symbol);
			const tones = [0, quality === 'm' ? 3 : 4, 7].map((interval) => pitchClass(root + interval));
			const shapes = triadPlaces(root, quality);
			expect(shapes.length, symbol).toBeGreaterThanOrEqual(3);
			for (const shape of shapes) {
				expect(shape.places.map((place) => place.string)).toEqual([3, 4, 5]);
				const pcs = triadNotes(shape).map(pitchClass);
				expect(new Set(pcs), symbol).toEqual(new Set(tones));
				expect(pcs[2], symbol).toBe(tones[{ root: 0, third: 1, fifth: 2 }[shape.top]]);
				expect(shape.lowest).toBeGreaterThanOrEqual(0);
				expect(shape.highest).toBeLessThanOrEqual(15);
			}
		}
	});

	it('names the shapes root, third and fifth on top, and brackets each one on the board', () => {
		const [figure] = fretboards(triads);
		expect(figure.spans?.map((span) => span.label)).toEqual(['Root on top', 'Third on top', 'Fifth on top']);
		expect(figure.dots.map(placeKey)).toEqual(G_TRIADS.flatMap((shape) => shape.places.map(placeKey)));
		for (const dot of figure.dots) {
			const pc = pitchClass(noteAt(TUNINGS.guitar, dot.string, dot.fret));
			expect(dot.label).toBe({ 7: 'R', 11: '3', 2: '5' }[pc]);
			expect(dot.role).toBe(pc === 7 ? 'root' : 'tone');
		}
		const text = triads.sections.flatMap(paragraphsOf).map((paragraph) => paragraph.text);
		for (const name of Object.values(TOP_NAMES))
			expect(
				text.some((line) => line.startsWith(name)),
				name
			).toBe(true);
	});

	it('moves each chord to the closest shape of the next, the lower one on a tie', () => {
		expect(ONE_FOUR_FIVE.map(({ symbol, shape }) => `${symbol} ${shape.places.map((p) => p.fret).join('-')}`)).toEqual([
			'G 7-8-7',
			'C 9-8-8',
			'D 7-7-5',
			'G 7-8-7'
		]);
		expect(
			ONE_FIVE_SIX_FOUR.map(({ symbol, shape }) => `${symbol} ${shape.places.map((p) => p.fret).join('-')}`)
		).toEqual(['G 7-8-7', 'D 7-7-5', 'Em 9-8-7', 'C 9-8-8']);
		for (const line of [ONE_FOUR_FIVE, ONE_FIVE_SIX_FOUR])
			line.slice(1).forEach(({ symbol, shape }, i) => {
				const from = line[i].shape;
				const { root, quality } = parseChordSymbol(symbol);
				const fewest = Math.min(...triadPlaces(root, quality).map((one) => fretsMoved(from, one)));
				expect(fretsMoved(from, shape), symbol).toBe(fewest);
				expect(closestShape(from, { root, quality })).toEqual(shape);
			});
	});

	it('plays G in three places, then each progression twice, struck on beats 1 and 3', () => {
		const [places, oneFour, oneFive, faster] = triads.drills;
		const g = buildDrill(places.settings).events;
		expect(g).toHaveLength(16);
		g.forEach((event, i) => expect(event.midi.length, `note ${i}`).toBe(i % 4 === 3 ? 3 : 1));
		for (const [drill, chords] of [
			[oneFour, ONE_FOUR_FIVE],
			[oneFive, ONE_FIVE_SIX_FOUR]
		] as const) {
			const events = buildDrill(drill.settings).events;
			expect(events.map((event) => event.beat)).toEqual(Array.from({ length: 16 }, (_, i) => i * 2));
			const expected = [...chords, ...chords].flatMap(({ shape }) => {
				const pcs = triadNotes(shape)
					.map(pitchClass)
					.sort((a, b) => a - b)
					.join(' ');
				return [pcs, pcs];
			});
			expect(struck(drill)).toEqual(expected);
		}
		expect(faster.settings).toEqual(places.settings);
	});

	it('runs G major in thirds major, minor, minor, major, major, minor, minor, and says so', () => {
		expect(G_THIRDS.map((pair) => pair.quality)).toEqual([
			'major',
			'minor',
			'minor',
			'major',
			'major',
			'minor',
			'minor'
		]);
		expect(G_THIRDS.map((pair) => [pair.lower.string, pair.upper.string])).toEqual(Array(7).fill([4, 5]));
		for (const pair of G_THIRDS) expect(pair.lower.fret - pair.upper.fret).toBe(pair.quality === 'major' ? 1 : 2);
		const text = thirdsAndSixths.sections.flatMap(paragraphsOf).map((paragraph) => paragraph.text);
		expect(text.some((line) => line.includes('major, minor, minor, major, major, minor, minor'))).toBe(true);
		const [table] = thirdsAndSixths.sections.flatMap(figuresOf).filter((figure) => figure.kind === 'table');
		if (table.kind !== 'table') throw new Error('no table');
		expect(table.rows.map((row) => row[4].split(',')[0])).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
	});

	it('plays G major in sixths on strings 3 and 1 from the open strings, a major sixth at one fret', () => {
		expect(G_SIXTHS[0].lower).toMatchObject({ string: 3, fret: 0 });
		expect(G_SIXTHS[0].upper).toMatchObject({ string: 5, fret: 0 });
		for (const pair of G_SIXTHS) expect(pair.lower.fret - pair.upper.fret).toBe(pair.quality === 'major' ? 0 : 1);
		expect(toTheOctave(G_SIXTHS).at(-1)?.lower.fret).toBe(12);
	});

	it('runs each pair drill up to the octave and back to G, both notes struck together or one at a time', () => {
		const [together, broken, sixths, faster] = thirdsAndSixths.drills;
		for (const [drill, pairs] of [
			[together, G_THIRDS],
			[sixths, G_SIXTHS]
		] as const) {
			const events = buildDrill(drill.settings).events;
			expect(events).toHaveLength(15);
			expect(events.every((event) => event.midi.length === 2)).toBe(true);
			expect(events.map((event) => event.midi[0])).toEqual([
				...toTheOctave(pairs).map((pair) => pair.lower.note),
				...pairs.toReversed().map((pair) => pair.lower.note)
			]);
		}
		expect(broken.settings).toMatchObject({ notes: pairsBroken(G_THIRDS) });
		const notes = buildDrill(broken.settings).events.map((event) => event.midi[0]);
		expect(notes.slice(0, 4)).toEqual([
			G_THIRDS[0].lower.note,
			G_THIRDS[0].upper.note,
			G_THIRDS[1].lower.note,
			G_THIRDS[1].upper.note
		]);
		expect(faster.settings).toEqual(together.settings);
	});

	it('changes major to minor, then picks each open chord from its root', () => {
		const [eToEm, aToAm, major, both] = building.drills;
		for (const [drill, chords] of [
			[eToEm, ['E', 'Em']],
			[aToAm, ['A', 'Am']]
		] as const) {
			if (drill.settings.type !== 'changes') throw new Error(`${drill.id} is not a chord changes drill`);
			expect([...new Set(drill.settings.chords.map((change) => change.chord))], drill.id).toEqual(chords);
		}
		for (const drill of [major, both]) {
			const events = buildDrill(drill.settings).events;
			for (let bar = 0; bar * 4 < events.length; bar++) {
				const [first, ...rest] = events.slice(bar * 4, bar * 4 + 4);
				expect(first.beat, drill.id).toBe(bar * 4);
				expect(Math.min(...rest.map((event) => event.midi[0])), drill.id).toBeGreaterThan(first.midi[0]);
			}
		}
		for (const shape of Object.values(OPEN_CHORDS)) {
			const [root] = fromTheRoot(shape);
			const tones = chordTones(shape);
			expect(tones.find((tone) => 6 - tone.string === root.string)?.tone, shape.name).toBe('root');
		}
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
						// A power chord on the guitar can be two strings, root and fifth.
						const fewest = instrument === 'guitar' && event.chord.quality === '5' ? 2 : 3;
						expect(sounded.length, `${drill.id} on ${instrument}`).toBeGreaterThanOrEqual(fewest);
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
