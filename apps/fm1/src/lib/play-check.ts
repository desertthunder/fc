import { CHORD_SECONDS } from './octave-plan';
import { foldTime, type Passage } from './passage';

/** `along` checks what is played while the song runs on. `wait` stops the song at each note until it is played. */
export type Mode = 'listen' | 'along' | 'wait';

/**
 * Two of them count as wrong keys: `octave` is the right key while the FM-1 is at another octave, and `ahead` is a key of
 * the next chord long before its time.
 */
export type Verdict = 'right' | 'early' | 'late' | 'missed' | 'wrong' | 'octave' | 'ahead';

export type Counts = Readonly<Record<Exclude<Verdict, 'octave' | 'ahead'>, number>>;

export const NO_COUNTS: Counts = { right: 0, early: 0, late: 0, missed: 0, wrong: 0 };

/** A note played this close to its time, in seconds, is right. */
const RIGHT_SECONDS = 0.08;
/** A note played this close to its time, in seconds, is early or late. Any further, and it is not that note. */
const NEAR_SECONDS = 0.2;
/** Times this close, in seconds, are the same time after rounding. */
export const SAME_SECONDS = 1e-4;

/** A key to press. Two notes of a chord that share a key are one press. */
type Press = {
	readonly sends: number;
	/** What a note is compared with: the note the key sends, or its pitch class when any octave counts. */
	readonly target: number;
	readonly start: number;
};
type Chord = { readonly start: number; readonly presses: readonly Press[] };

/** Whether a later note fits a press better than an earlier one. In a fast run of one note, the next is often nearer. */
const isBetter = (later: number, earlier: number): boolean =>
	Math.abs(earlier) > RIGHT_SECONDS && Math.abs(later) < Math.abs(earlier);

const pitchClass = (pitch: number): number => pitch % 12;

function listChords({ notes, isAnyOctave }: Passage): Chord[] {
	const chords: { start: number; presses: Press[] }[] = [];
	for (const { start, isMine, sends } of notes) {
		if (!isMine || sends === undefined) continue;
		const press = { sends, target: isAnyOctave ? pitchClass(sends) : sends, start };
		const chord = chords.at(-1);
		if (!chord || start - chord.start > CHORD_SECONDS) chords.push({ start, presses: [press] });
		else if (!chord.presses.some((other) => other.sends === sends)) chord.presses.push(press);
	}
	return chords;
}

/** Compares what is played with the player's notes. Its times run on past the end of a loop, as in `Place`. */
export class PlayCheck {
	readonly #passage: Passage;
	readonly #waits: boolean;
	readonly #from: number;
	readonly #chords: readonly Chord[];
	/** The first chord with a note still to come, counted on through each time round the loop. */
	#oldest: number;
	/** The notes that were played, by the number of their chord. */
	readonly #played = new Map<number, Set<Press>>();
	#counts = NO_COUNTS;
	#verdict: Verdict | undefined;

	/** Checks the notes from `from` on. */
	constructor(passage: Passage, mode: Exclude<Mode, 'listen'>, from: number) {
		this.#passage = passage;
		this.#waits = mode === 'wait';
		this.#from = from;
		this.#chords = listChords(passage);
		const { lap } = foldTime(passage, from + SAME_SECONDS);
		const time = from - lap * (passage.end - passage.start);
		const first = this.#chords.findIndex(({ start }) => start >= time - SAME_SECONDS);
		this.#oldest = lap * this.#chords.length + (first === -1 ? this.#chords.length : first);
	}

	get counts(): Counts {
		return this.#counts;
	}

	/** How the last note went. */
	get verdict(): Verdict | undefined {
		return this.#verdict;
	}

	/** Where the song stops until the player plays. Only in Wait for me. */
	get waitsAt(): number | undefined {
		return this.#waits ? this.#chordAt(this.#oldest)?.time : undefined;
	}

	/** Takes a note played at `time`. `speed` is the speed of the song, since how early or late it is does not depend on it. */
	press(pitch: number, time: number, speed: number): void {
		const near = NEAR_SECONDS * speed;
		// In a count-in, a note is only a warm-up.
		if (time < this.#from - near) return;
		this.advance(time, speed);

		const target = this.#passage.isAnyOctave ? pitchClass(pitch) : pitch;
		let best: { index: number; press: Press; distance: number } | undefined;
		let isOctaveOff = false;
		let isAhead = false;
		for (let index = this.#oldest; ; index++) {
			const chord = this.#chordAt(index);
			if (!chord) break;
			if (chord.time > time + near) {
				isAhead = chord.presses.some((press) => press.target === target);
				break;
			}
			for (const press of chord.presses) {
				const distance = (time - press.start - chord.offset) / speed;
				const isNear = distance >= -NEAR_SECONDS && (this.#waits || distance <= NEAR_SECONDS);
				if (!isNear || this.#played.get(index)?.has(press)) continue;
				if (press.target !== target) {
					if (pitchClass(press.target) === pitchClass(target)) isOctaveOff = true;
				} else if (!best || (!this.#waits && isBetter(distance, best.distance))) {
					best = { index, press, distance };
				}
			}
		}

		if (!best) {
			this.#count('wrong');
			if (isOctaveOff) this.#verdict = 'octave';
			else if (isAhead) this.#verdict = 'ahead';
			return;
		}
		const played = this.#played.get(best.index) ?? new Set();
		this.#played.set(best.index, played.add(best.press));
		if (this.#waits || Math.abs(best.distance) <= RIGHT_SECONDS) this.#count('right');
		else this.#count(best.distance < 0 ? 'early' : 'late');
		while (this.#missingAt(this.#oldest) === 0) this.#leaveOldest();
	}

	/** Counts the notes that can no longer be played at `time` as missed. */
	advance(time: number, speed: number): void {
		if (this.#waits) return;
		for (let chord = this.#chordAt(this.#oldest); chord; chord = this.#chordAt(this.#oldest)) {
			const last = chord.presses[chord.presses.length - 1].start + chord.offset;
			if (time - last <= NEAR_SECONDS * speed) return;
			this.#missOldest();
		}
	}

	/** Counts the notes still to come as missed, at the end of the song. */
	finish(): void {
		if (this.#passage.loops) return;
		while (this.#chordAt(this.#oldest)) this.#missOldest();
	}

	#missOldest(): void {
		const missing = this.#missingAt(this.#oldest) ?? 0;
		if (missing > 0) this.#count('missed', missing);
		this.#leaveOldest();
	}

	#leaveOldest(): void {
		this.#played.delete(this.#oldest);
		this.#oldest++;
	}

	#missingAt(index: number): number | undefined {
		const chord = this.#chordAt(index);
		return chord && chord.presses.length - (this.#played.get(index)?.size ?? 0);
	}

	#chordAt(index: number): (Chord & { time: number; offset: number }) | undefined {
		const { loops, start, end } = this.#passage;
		const count = this.#chords.length;
		if (count === 0 || (!loops && index >= count)) return undefined;
		const chord = this.#chords[index % count];
		const offset = Math.floor(index / count) * (end - start);
		return { ...chord, offset, time: chord.start + offset };
	}

	#count(verdict: keyof Counts, by = 1): void {
		this.#counts = { ...this.#counts, [verdict]: this.#counts[verdict] + by };
		this.#verdict = verdict;
	}
}
