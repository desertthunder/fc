import { pitchClass } from '@fc/theory';
import type { Drill } from './drill';

/** A note or hit the player made. */
export type PlayedNote = {
	/** MIDI note. Ignored for rhythm drills, where any key or pad counts. */
	midi: number;
	/** When it was played, in milliseconds from the first beat of the drill. */
	time: number;
};

export type GradeOptions = {
	/** Tempo the drill was played at. */
	bpm: number;
	/**
	 * The player's timing offset in milliseconds, taken off every played time before grading.
	 * It makes up for the delay between pressing a key and the app hearing about it.
	 */
	offset?: number;
};

export type EventResult = {
	/** `right`: the expected note or chord. `wrong`: something else was played in its place. `missed`: nothing. */
	status: 'right' | 'wrong' | 'missed';
	/** Milliseconds from the event's beat. Negative is early. Absent when missed. */
	timing?: number;
};

export type TakeResult = {
	/** One result per drill event, in order. */
	events: EventResult[];
	/** How many events were right. */
	right: number;
	/** Notes that matched no event: too far from any beat, or a second note where one was already played. */
	extra: number;
	/** 0 to 1. Each right event earns its timing score, everything else earns nothing. */
	score: number;
	/** Average distance from the beat in milliseconds, ignoring direction. `null` when nothing was played. */
	averageTiming: number | null;
	/** Average timing in milliseconds with direction: negative means rushing, positive means dragging. */
	bias: number | null;
};

/** Timing this close to the beat, in milliseconds, earns full marks. */
const FULL_MARKS_WITHIN = 60;
/** Timing this far out or further earns the lowest mark a right note can get. */
const LOWEST_MARK_FROM = 200;
const LOWEST_MARK = 0.4;
/** A single note is never matched to a beat further away than this, in milliseconds. */
const WIDEST_WINDOW = 300;
/** A chord may start up to half a beat before its bar. */
const CHORD_LEAD = 0.5;

/**
 * Score for one right note by its timing: 1 within 60 ms of the beat, falling in a straight line to 0.4 at 200 ms.
 *
 * @example timingScore(-130) // 0.7
 */
export const timingScore = (timing: number): number => {
	const distance = Math.abs(timing);
	if (distance <= FULL_MARKS_WITHIN) return 1;
	if (distance >= LOWEST_MARK_FROM) return LOWEST_MARK;
	return 1 - ((1 - LOWEST_MARK) * (distance - FULL_MARKS_WITHIN)) / (LOWEST_MARK_FROM - FULL_MARKS_WITHIN);
};

/** A played note with its offset taken off, as both milliseconds and beats. */
type Timed = { midi: number; time: number; beat: number };

/** Chords: every note played inside a bar's window is collected, and the bar is right if they are exactly the chord. */
const gradeChords = (drill: Drill, beats: Timed[], msPerBeat: number): EventResult[] => {
	const played = drill.events.map(() => ({ pitchClasses: new Set<number>(), timing: undefined as number | undefined }));
	for (const note of beats) {
		const index = drill.events.findIndex(
			(event) => note.beat >= event.beat - CHORD_LEAD && note.beat < event.beat + event.duration - CHORD_LEAD
		);
		if (index < 0) continue;
		played[index].pitchClasses.add(pitchClass(note.midi));
		played[index].timing ??= note.time - drill.events[index].beat * msPerBeat;
	}
	return drill.events.map((event, i): EventResult => {
		const { pitchClasses, timing } = played[i];
		if (pitchClasses.size === 0) return { status: 'missed' };
		const complete = event.pitchClasses.every((pc) => pitchClasses.has(pc));
		const stray = [...pitchClasses].some((pc) => !event.pitchClasses.includes(pc));
		return { status: complete && !stray ? 'right' : 'wrong', timing };
	});
};

/** Single notes and hits: each played note goes to the nearest event, if it is close enough and still free. */
const gradeNotes = (drill: Drill, beats: Timed[], msPerBeat: number) => {
	const window = Math.min(drill.minGap / 2, WIDEST_WINDOW / msPerBeat);
	const events: EventResult[] = drill.events.map(() => ({ status: 'missed' }));
	let extra = 0;
	for (const note of beats) {
		let nearest = 0;
		drill.events.forEach((event, i) => {
			if (Math.abs(note.beat - event.beat) < Math.abs(note.beat - drill.events[nearest].beat)) nearest = i;
		});
		const event = drill.events[nearest];
		if (Math.abs(note.beat - event.beat) > window || events[nearest].status !== 'missed') {
			extra++;
			continue;
		}
		const right = event.hit !== undefined || event.pitchClasses[0] === pitchClass(note.midi);
		events[nearest] = { status: right ? 'right' : 'wrong', timing: note.time - event.beat * msPerBeat };
	}
	return { events, extra };
};

/**
 * Compare what was played with what the drill expected.
 *
 * Any octave counts. In chord drills the notes of a chord can arrive in any order and inversion; stray notes inside
 * a bar make it wrong, and its timing is taken from the first note. Extra notes are only counted in scale and
 * rhythm drills.
 */
export const gradeTake = (drill: Drill, played: readonly PlayedNote[], options: GradeOptions): TakeResult => {
	const msPerBeat = 60_000 / options.bpm;
	const beats = [...played]
		.sort((a, b) => a.time - b.time)
		.map((note): Timed => {
			const time = note.time - (options.offset ?? 0);
			return { midi: note.midi, time, beat: time / msPerBeat };
		});

	const isChords = drill.settings.type === 'chords' || drill.settings.type === 'progression';
	const { events, extra } = isChords
		? { events: gradeChords(drill, beats, msPerBeat), extra: 0 }
		: gradeNotes(drill, beats, msPerBeat);

	const timings = events.flatMap((event) => (event.timing === undefined ? [] : [event.timing]));
	const mean = (values: number[]) =>
		values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
	return {
		events,
		right: events.filter((event) => event.status === 'right').length,
		extra,
		score:
			events.reduce((sum, event) => sum + (event.status === 'right' ? timingScore(event.timing ?? 0) : 0), 0) /
			events.length,
		averageTiming: mean(timings.map(Math.abs)),
		bias: mean(timings)
	};
};
