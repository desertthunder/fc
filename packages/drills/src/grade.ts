import { pitchClass } from '@fc/theory';
import { drillHands, isChordDrill } from './build';
import type { Drill, DrillEvent, Hand } from './drill';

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
	/**
	 * Grade this hand only. The other hand's events are skipped, and notes that belong to it are not counted at all.
	 * Without it every hand is graded. A hand the drill does not have grades nothing.
	 */
	hand?: Hand;
};

export type EventResult = {
	/**
	 * `right`: the expected note or chord. `wrong`: something else was played in its place. `missed`: nothing.
	 * `skipped`: the event is the other hand's, and the take graded one hand only.
	 */
	status: 'right' | 'wrong' | 'missed' | 'skipped';
	/** Milliseconds from the event's beat. Negative is early. Absent when missed. */
	timing?: number;
};

/** How one hand did. */
export type HandResult = {
	/** How many of the hand's events were right. */
	right: number;
	/** Notes of the hand's that matched none of its events. */
	extra: number;
	/** 0 to 1, as `TakeResult.score`, over the hand's events. */
	score: number;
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
	/** A result for each hand graded. A drill without a left hand has only `R`. */
	hands: Partial<Record<Hand, HandResult>>;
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
const gradeChords = (drill: Pick<Drill, 'events'>, beats: Timed[], msPerBeat: number): EventResult[] => {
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
const gradeNotes = (drill: Pick<Drill, 'events' | 'minGap'>, beats: Timed[], msPerBeat: number) => {
	const window = Math.min(drill.minGap / 2, WIDEST_WINDOW / msPerBeat);
	const events: EventResult[] = drill.events.map(() => ({ status: 'missed' }));
	let extra = 0;
	for (const note of beats) {
		let nearest = 0;
		drill.events.forEach((event, i) => {
			if (Math.abs(note.beat - event.beat) < Math.abs(note.beat - drill.events[nearest].beat)) nearest = i;
		});
		// When two events fall together, as both hands do at the start of a polyrhythm, a second note takes the other.
		const together = drill.events.findIndex(
			(event, i) => event.beat === drill.events[nearest].beat && events[i].status === 'missed'
		);
		if (together >= 0) nearest = together;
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

const handOf = (event: DrillEvent): Hand => event.hand ?? 'R';

/**
 * How far, in semitones, a played note is from what one hand's events expect around its beat: the notes of the events
 * sounding at that beat, a chord's from half a beat before its start, and of the events starting nearest to it.
 */
const pitchDistance = (events: readonly DrillEvent[], note: Timed): number => {
	const nearest = Math.min(...events.map((event) => Math.abs(note.beat - event.beat)));
	const near = events.filter(
		(event) =>
			Math.abs(note.beat - event.beat) === nearest ||
			(note.beat >= event.beat - CHORD_LEAD && note.beat < event.beat + event.duration)
	);
	return Math.min(...near.flatMap((event) => event.midi.map((midi) => Math.abs(midi - note.midi))));
};

/**
 * The hand a played note belongs to: the one whose part is nearest its pitch at its time. A tie goes to the right
 * hand. With one hand in the drill every note is that hand's.
 */
const handOfNote = (parts: ReadonlyMap<Hand, DrillEvent[]>, note: Timed): Hand => {
	const left = parts.get('L');
	const right = parts.get('R');
	if (!left) return 'R';
	if (!right) return 'L';
	return pitchDistance(left, note) < pitchDistance(right, note) ? 'L' : 'R';
};

const mean = (values: number[]) =>
	values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

/** Each right event earns its timing score, everything else nothing, averaged over the events. 0 with no events. */
const scoreOf = (events: readonly EventResult[]): number =>
	events.length
		? events.reduce((sum, event) => sum + (event.status === 'right' ? timingScore(event.timing ?? 0) : 0), 0) /
			events.length
		: 0;

/**
 * Compare what was played with what the drill expected.
 *
 * Any octave counts. Two hits at the same beat, as both hands play together in a polyrhythm, each need a note. In chord drills the notes of a chord can arrive in any order and inversion; stray notes inside
 * a bar make it wrong, and its timing is taken from the first note. Extra notes are only counted in scale, tab and
 * rhythm drills.
 *
 * In a drill with two hands, each played note first goes to the hand whose part is nearest its pitch at its time,
 * and each hand is then graded on its own, as above. The score is over the events of every hand graded.
 */
export const gradeTake = (drill: Drill, played: readonly PlayedNote[], options: GradeOptions): TakeResult => {
	const msPerBeat = 60_000 / options.bpm;
	const beats = [...played]
		.sort((a, b) => a.time - b.time)
		.map((note): Timed => {
			const time = note.time - (options.offset ?? 0);
			return { midi: note.midi, time, beat: time / msPerBeat };
		});

	/** Each hand's events, in drill order. */
	const parts = new Map(
		drillHands(drill).map((hand) => [hand, drill.events.filter((event) => handOf(event) === hand)] as const)
	);
	const graded = [...parts.keys()].filter((hand) => options.hand === undefined || options.hand === hand);
	const events: EventResult[] = drill.events.map(() => ({ status: 'skipped' }));
	const hands: Partial<Record<Hand, HandResult>> = {};
	let extra = 0;
	for (const hand of graded) {
		const part = parts.get(hand)!;
		const notes = beats.filter((note) => handOfNote(parts, note) === hand);
		const result = isChordDrill(drill.settings)
			? { events: gradeChords({ events: part }, notes, msPerBeat), extra: 0 }
			: gradeNotes({ events: part, minGap: drill.minGap }, notes, msPerBeat);
		const indexes = drill.events.flatMap((event, i) => (handOf(event) === hand ? [i] : []));
		result.events.forEach((event, i) => (events[indexes[i]] = event));
		extra += result.extra;
		hands[hand] = {
			right: result.events.filter((event) => event.status === 'right').length,
			extra: result.extra,
			score: scoreOf(result.events)
		};
	}

	const counted = events.filter((event) => event.status !== 'skipped');
	const timings = counted.flatMap((event) => (event.timing === undefined ? [] : [event.timing]));
	return {
		events,
		right: counted.filter((event) => event.status === 'right').length,
		extra,
		score: scoreOf(counted),
		averageTiming: mean(timings.map(Math.abs)),
		bias: mean(timings),
		hands
	};
};
