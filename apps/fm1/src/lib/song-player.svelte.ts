import { type AudioEngine, type Bus, playClap, playHat, playKick } from '@fc/audio';
import { barAtTime, foldTime, type Passage, type PassageNote, type Place } from './passage';
import { type Counts, type Mode, NO_COUNTS, PlayCheck, SAME_SECONDS, type Verdict } from './play-check';

/** What the page plays: every note, only those the player does not play, or none. */
export type PagePlays = 'everything' | 'other' | 'nothing';

export type Playback = {
	readonly passage: Passage;
	readonly mode: Mode;
	readonly plays: PagePlays;
	/** 1 is the speed of the song. */
	readonly speed: number;
	readonly hasClick: boolean;
	readonly hasCountIn: boolean;
};

/** A sound to schedule, at a time in the song. */
type Cue = {
	readonly time: number;
	/** When it ends. A drum or a click ends as it starts. */
	readonly end: number;
	/** Schedules it at a moment on the audio clock, from `from` on when it started before that. */
	readonly sound: (clock: number, bus: Bus, from?: number) => void;
};

/** Time from the press to the first sound, so that it is not late. In seconds, like the times below. */
const LEAD_IN = 0.05;
/** How far ahead sounds are scheduled. A browser wakes a tab in the background only once a second. */
const LOOKAHEAD = 1.5;
/** Time for the last note to fade before playback ends. */
const TAIL = 0.3;
/** How often to schedule more sounds, in milliseconds. */
const WAKE_EVERY = 100;
/** How long to wait for the browser to start audio, in milliseconds. */
const START_WAIT = 1000;
const START_CHECK = 50;

/** Where it waits, the place is this far past the note, in seconds, so that rounding never puts it before the note. */
const PAST_NOTE = 1e-6;

/** The player's part is louder than the rest, so it can be told apart. */
const MY_GAIN = 0.2;
const OTHER_GAIN = 0.12;
const DRUM_LEVEL = 0.4;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Plays a drum of the General MIDI map on the nearest of the three drum sounds. */
function playDrum(pitch: number, time: number, bus: Bus): void {
	const hit = { time, level: DRUM_LEVEL };
	if (pitch === 35 || pitch === 36) playKick(bus.node, hit);
	else if (pitch >= 37 && pitch <= 40) playClap(bus.node, hit);
	else playHat(bus.node, hit);
}

/** Plays a passage of a song and says where it is. */
export class SongPlayer {
	readonly #engine: AudioEngine;
	#playback: Playback;
	#isPlaying = $state(false);
	#hasFailed = $state(false);
	#place = $state.raw<Place>({ time: 0, from: 0 });
	#isWaiting = $state(false);
	#counts = $state.raw(NO_COUNTS);
	#verdict = $state.raw<Verdict>();
	/** Checks what is played. Missing in Listen and until sound starts. */
	#check: PlayCheck | undefined;
	/** A moment on the audio clock and the time of the passage that sounds then. Missing until sound starts. */
	#anchor: { readonly clock: number; readonly time: number } | undefined;
	/** The clicks of the count-in, which come before `from`. */
	#countIn: readonly Cue[] = [];
	#silence: (() => void) | undefined;
	/** Schedules the sounds that have come near. */
	#wake: (() => void) | undefined;
	/** Changes with each start and stop, so that a slow start can tell it is no longer wanted. */
	#run = 0;

	constructor(engine: AudioEngine, playback: Playback) {
		this.#engine = engine;
		this.#playback = playback;
		this.#rest(playback.passage.start);
	}

	get isPlaying(): boolean {
		return this.#isPlaying;
	}

	/** Whether the last press of Play got no sound from the browser. */
	get hasFailed(): boolean {
		return this.#hasFailed;
	}

	/** Where playback is, or where it starts next. `follow` keeps it up to date. */
	get place(): Place {
		return this.#place;
	}

	/** Whether it stands at a note until the player plays it. */
	get isWaiting(): boolean {
		return this.#isWaiting;
	}

	/** How the notes went since the last start. */
	get counts(): Counts {
		return this.#counts;
	}

	/** How the last note went. */
	get verdict(): Verdict | undefined {
		return this.#verdict;
	}

	/** Moves `place` to what is heard now. Call it for each frame. */
	follow(): void {
		if (!this.#anchor) return;
		const { passage } = this.#playback;
		const heard = this.#timeAt(this.#engine.now() - this.#engine.latency());
		const latest = passage.loops ? heard : Math.min(heard, passage.end);
		const waitsAt = this.#check?.waitsAt;
		this.#isWaiting = waitsAt !== undefined && heard >= waitsAt;
		// After a wait, what is heard starts a little before the note, and the picture must not jump back to it.
		const time = Math.max(this.#isWaiting ? latest + PAST_NOTE : latest, this.#place.time);
		this.#place = { time, from: this.#place.from };
		this.#check?.advance(heard, this.#playback.speed);
		this.#showCheck();
	}

	/** Takes a note from the FM-1 that was played `secondsAgo`. */
	press(pitch: number, secondsAgo = 0): void {
		if (!this.#anchor || !this.#check) return;
		const now = this.#engine.now();
		const waitedAt = this.#check.waitsAt;
		const hasStopped = waitedAt !== undefined && this.#timeAt(now) >= waitedAt;
		const played = this.#timeAt(now - this.#engine.latency() - secondsAgo);
		// Where the song has stopped, the note is due, however late the sound reaches the ear.
		this.#check.press(pitch, hasStopped ? waitedAt : played, this.#playback.speed);
		if (hasStopped && this.#check.waitsAt !== waitedAt) this.#anchor = { clock: now, time: waitedAt };
		this.#showCheck();
		this.#wake?.();
	}

	/** Plays from the bar it rests at. Call it from a press, or browsers refuse. */
	async play(): Promise<void> {
		this.stop();
		const run = ++this.#run;
		this.#isPlaying = true;
		this.#hasFailed = false;
		this.#resetCounts();
		this.#place = { time: this.#leadTo(this.#place.from), from: this.#place.from };
		const canPlay = await this.#startAudio();
		if (run !== this.#run) return;
		if (!canPlay) {
			this.stop();
			this.#hasFailed = true;
			return;
		}
		const { passage, hasCountIn } = this.#playback;
		const { from } = this.#place;
		const { beats, start, end } = barAtTime(passage, from);
		this.#countIn = hasCountIn ? this.#clicks(beats, start - end) : [];
		const lead = this.#leadTo(from);
		this.#place = { time: lead, from };
		this.#check = this.#createCheck(from);
		this.#start(lead, this.#engine.now() + (hasCountIn ? LEAD_IN : 0));
	}

	/** Stops, and rests at the start of the bar it was in. */
	stop(): void {
		if (!this.#isPlaying) return;
		this.follow();
		const { passage } = this.#playback;
		const { time, from } = this.#place;
		this.#halt();
		const hasEnded = !passage.loops && time >= passage.end;
		this.#rest(hasEnded ? passage.start : barAtTime(passage, foldTime(passage, Math.max(time, from)).time).start);
	}

	/** Goes back to the start of the passage, and plays on from there if it was playing. */
	async restart(): Promise<void> {
		const wasPlaying = this.#isPlaying;
		this.#halt();
		this.#rest(this.#playback.passage.start);
		if (wasPlaying) await this.play();
	}

	/** Takes changed settings, also while it plays. Another song stops it. */
	update(next: Playback): void {
		const { passage: before, mode, plays, speed, hasClick } = this.#playback;
		const { passage } = next;
		// The count-in is for the next Play, so a change of it leaves what sounds now alone.
		const isSameMode = mode === next.mode;
		const isSameSound = plays === next.plays && speed === next.speed && hasClick === next.hasClick;
		if (passage === before && isSameMode && isSameSound) {
			this.#playback = next;
			return;
		}
		if (passage !== before || !isSameMode) this.#resetCounts();
		if (passage.timeline !== before.timeline) {
			this.#playback = next;
			this.#halt();
			this.#rest(passage.start);
			return;
		}

		const now = this.#engine.now();
		const reached = this.#timeAt(now);
		const { lap, time } = foldTime(before, reached + PAST_NOTE);
		const from = lap > 0 ? before.start : this.#place.from;
		this.#playback = next;
		if (!before.loops && reached >= before.end) {
			this.#halt();
			this.#rest(passage.start);
			return;
		}

		if (this.#anchor && passage === before) {
			if (!isSameMode) this.#check = this.#createCheck(Math.max(reached, this.#place.from));
			this.#place = { time: reached, from: this.#place.from };
			this.#start(reached, now);
			return;
		}

		const isInside = Math.max(time, from) >= passage.start && Math.max(time, from) < passage.end;
		if (!this.#anchor) {
			const isNewLoop = passage.loops && passage.start !== before.start;
			this.#rest(isInside && !isNewLoop ? from : passage.start);
			return;
		}
		if (time >= from || !isInside) this.#countIn = [];
		if (isInside) {
			this.#place = { time, from: Math.max(from, passage.start) };
			this.#check = this.#createCheck(Math.max(time, this.#place.from));
			this.#start(time, now);
		} else {
			this.#rest(passage.start);
			this.#check = this.#createCheck(passage.start);
			this.#start(passage.start, now + LEAD_IN);
		}
	}

	/** Where playback starts to reach `from`: a bar before it with a count-in, or else just before it. */
	#leadTo(from: number): number {
		const { passage, speed, hasCountIn } = this.#playback;
		const { start, end } = barAtTime(passage, from);
		return from - (hasCountIn ? end - start : LEAD_IN * speed);
	}

	#timeAt(clock: number): number {
		if (!this.#anchor) return this.#place.time;
		const time = this.#anchor.time + (clock - this.#anchor.clock) * this.#playback.speed;
		return Math.min(time, this.#check?.waitsAt ?? time);
	}

	/** Starts to check the player's notes from a time on. */
	#createCheck(from: number): PlayCheck | undefined {
		const { passage, mode } = this.#playback;
		return mode === 'listen' ? undefined : new PlayCheck(passage, mode, from);
	}

	#resetCounts(): void {
		this.#counts = NO_COUNTS;
		this.#verdict = undefined;
	}

	#showCheck(): void {
		if (!this.#check) return;
		this.#counts = this.#check.counts;
		this.#verdict = this.#check.verdict;
	}

	#rest(time: number): void {
		this.#place = { time, from: time };
	}

	#halt(): void {
		this.#run++;
		this.#silence?.();
		this.#silence = undefined;
		this.#wake = undefined;
		this.#check = undefined;
		this.#isWaiting = false;
		this.#anchor = undefined;
		this.#isPlaying = false;
	}

	async #startAudio(): Promise<boolean> {
		if (!this.#engine.unlock()) return false;
		for (let waited = 0; !this.#engine.ready && waited < START_WAIT; waited += START_CHECK) await sleep(START_CHECK);
		return this.#engine.ready;
	}

	/** Schedules everything from `time` on, which sounds at `clock`. */
	#start(time: number, clock: number): void {
		this.#silence?.();
		this.#anchor = { clock, time };
		const engine = this.#engine;
		const { passage, speed } = this.#playback;
		const length = passage.end - passage.start;
		const bus = engine.bus();
		const cues = this.#cues();
		/** When a time sounds. It changes with each wait. */
		const clockOf = (cueTime: number) =>
			this.#anchor ? this.#anchor.clock + (cueTime - this.#anchor.time) / speed : clock;
		for (const cue of this.#countIn) if (cue.time >= time) cue.sound(clockOf(cue.time), bus);

		const { from } = this.#place;
		let { lap } = foldTime(passage, time + PAST_NOTE);
		const inSong = time - lap * length;
		const first = lap === 0 ? Math.max(inSong, from) : inSong;
		// A note that sounds when a setting changes goes on for the rest of its length.
		for (const cue of cues) {
			const hasPlayed = lap > 0 || cue.time >= from;
			if (hasPlayed && cue.time < inSong - SAME_SECONDS && cue.end > inSong) cue.sound(clock, bus, inSong);
		}

		let next = cues.findIndex((cue) => cue.time >= first - SAME_SECONDS);
		if (next === -1) next = cues.length;
		const wake = () => {
			const now = engine.now();
			const waitsAt = this.#check?.waitsAt;
			while (cues.length > 0) {
				if (next === cues.length) {
					if (!passage.loops) break;
					lap++;
					next = 0;
				}
				const cueTime = cues[next].time + lap * length;
				const at = clockOf(cueTime);
				if (at >= now + LOOKAHEAD || (waitsAt !== undefined && cueTime >= waitsAt - SAME_SECONDS)) break;
				cues[next++].sound(at, bus);
			}
			if (!passage.loops && waitsAt === undefined && now >= clockOf(passage.end) + TAIL + engine.latency()) {
				this.#check?.finish();
				this.#showCheck();
				this.#halt();
				this.#rest(passage.start);
			}
		};
		const timer = setInterval(wake, WAKE_EVERY);
		this.#wake = wake;
		this.#silence = () => {
			clearInterval(timer);
			bus.stop();
		};
		wake();
	}

	#cues(): Cue[] {
		const { passage, plays, speed, hasClick } = this.#playback;
		const isPlayed = ({ isMine }: PassageNote) => plays === 'everything' || (plays === 'other' && !isMine);
		const notes = passage.notes.filter(isPlayed).map(({ start, end, pitch, isMine, isDrums }): Cue => ({
			time: start,
			end: isDrums ? start : end,
			sound: (time, bus, from = start) => {
				if (isDrums) playDrum(pitch, time, bus);
				else
					this.#engine.tone(pitch, { time, duration: (end - from) / speed, gain: isMine ? MY_GAIN : OTHER_GAIN, bus });
			}
		}));
		const clicks = hasClick ? passage.bars.flatMap(({ beats }) => this.#clicks(beats)) : [];
		return [...notes, ...clicks].sort((one, two) => one.time - two.time);
	}

	#clicks(beats: readonly number[], offset = 0): Cue[] {
		return beats.map((beat, index) => ({
			time: beat + offset,
			end: beat + offset,
			sound: (time, bus) => this.#engine.click({ time, strong: index === 0, bus })
		}));
	}
}
