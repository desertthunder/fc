import type { AudioEngine } from '@fc/audio';
import { createDrumVoice, createPitchedVoice } from './channel-voices';
import { CHANNELS, type LsdjSong } from './lsdj-song';
import { listPlayedRows } from './played-rows';

/** What is playing: one bar, or the whole song when `bar` is left out. */
type Playing = { readonly bar: number | undefined };

/** Time from the press to the first row, so that the first row is not late. In seconds, like the times below. */
const LEAD_IN = 0.05;
/** How far ahead rows are scheduled. A browser wakes a tab in the background only once a second. */
const LOOKAHEAD = 1.5;
/** Time for the last drum to fade before playback ends. */
const TAIL = 0.3;
/** Time for the fade of a stopped bus. */
const STOP_FADE = 0.2;
/** How often to schedule more rows, in milliseconds. */
const WAKE_EVERY = 100;
/** How long to wait for the browser to start audio, in milliseconds. */
const START_WAIT = 1000;
const START_CHECK = 50;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Plays a fitted song from its phrases, to check its notes by ear. */
export class SongPlayer {
	readonly #engine: AudioEngine;
	#playing = $state.raw<Playing>();
	#hasFailed = $state(false);
	#silence: (() => void) | undefined;

	constructor(engine: AudioEngine) {
		this.#engine = engine;
	}

	get playing(): Playing | undefined {
		return this.#playing;
	}

	/** Whether the last press of Play got no sound from the browser. */
	get hasFailed(): boolean {
		return this.#hasFailed;
	}

	/** Plays one bar of the song, or all of it when `bar` is left out. Call it from a press, or browsers refuse. */
	async play(song: LsdjSong, bar?: number): Promise<void> {
		this.stop();
		const playing: Playing = { bar };
		this.#playing = playing;
		this.#hasFailed = false;
		const canPlay = await this.#startAudio();
		// Stop, or another Play, came while the browser started its audio.
		if (this.#playing !== playing) return;
		if (canPlay) {
			this.#schedule(song, bar);
		} else {
			this.#playing = undefined;
			this.#hasFailed = true;
		}
	}

	stop(): void {
		this.#silence?.();
		this.#silence = undefined;
		this.#playing = undefined;
	}

	async #startAudio(): Promise<boolean> {
		if (!this.#engine.unlock()) return false;
		for (let waited = 0; !this.#engine.ready && waited < START_WAIT; waited += START_CHECK) await sleep(START_CHECK);
		return this.#engine.ready;
	}

	#schedule(song: LsdjSong, bar: number | undefined): void {
		const engine = this.#engine;
		const rows = listPlayedRows(song).filter((row) => bar === undefined || row.bar === bar);
		const [first, last] = [rows[0], rows.at(-1)];
		if (!first || !last) {
			this.stop();
			return;
		}
		const bus = engine.bus();
		const voices = CHANNELS.filter((channel) => first.cells[channel] !== undefined).map((channel) => ({
			channel,
			voice:
				channel === 'NOI'
					? createDrumVoice(bus.node, song.instruments)
					: createPitchedVoice(bus.node, channel, song.ticksPerRow)
		}));
		const offset = engine.now() + LEAD_IN - first.start;
		const end = offset + last.start + last.duration;
		for (const { voice } of voices) voice.stop(end);

		let next = 0;
		const wake = () => {
			const now = engine.now();
			for (let row = rows[next]; row && offset + row.start < now + LOOKAHEAD; row = rows[++next]) {
				const time = { start: offset + row.start, duration: row.duration };
				for (const { channel, voice } of voices) voice.playRow(row.cells[channel] ?? {}, time);
			}
			if (now >= end + TAIL) this.stop();
		};
		const timer = setInterval(wake, WAKE_EVERY);
		this.#silence = () => {
			clearInterval(timer);
			bus.stop();
			for (const { voice } of voices) voice.stop(Math.min(end, engine.now() + STOP_FADE));
		};
		wake();
	}
}
