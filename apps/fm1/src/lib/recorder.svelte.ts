import { type AudioDevice, type AudioInput, type AudioInputStatus, createAudioInput } from '@fc/input';
import type { NoteListener } from './fm1-link.svelte';
import { NoteTaker } from './note-taker';
import type { LevelMessage, RecorderMessage } from './recorder-worklet';
import workletUrl from './recorder-worklet.ts?worker&url';
import { SoundClock } from './sound-clock';
import type { TakeLibrary } from './take-library.svelte';

const STORAGE_KEY = 'fm1-input';
/** Names FM-1 firmware uses over USB. */
const FM1_NAME = /fm-?1|backline/i;
/** The id Chrome gives a second entry for the system's own pick, which changes when that does. */
const SYSTEM_PICK = 'default';

/** Anything quieter counts as no sound: -60 dB. */
const SILENCE = 0.001;
/** How long a take goes without a sound before the page says so, in seconds. */
const SILENT_AFTER = 3;
/** How much of the level is left at the next stretch of sound, so that a short peak can be read. */
const LEVEL_FALL = 0.85;
/** How many stretches the moving waveform shows, about four seconds. */
const RECENT = 90;
/** How long a paused input has to let sound in after a press, in milliseconds. */
const RESUME_WAIT = 1000;
/** How long the audio thread has to send the end of a take, in milliseconds. It cannot when the input is unplugged. */
const END_WAIT = 500;

/** The input to open: the FM-1 when there is one, or else the one picked last. `undefined` leaves it to the browser. */
export function pickInput(devices: readonly AudioDevice[], last: string | undefined): string | undefined {
	const isFm1 = ({ id, name }: AudioDevice) => id !== SYSTEM_PICK && FM1_NAME.test(name);
	return (devices.find(isFm1) ?? devices.find(({ id }) => id === last))?.id;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function readLastInput(): string | undefined {
	try {
		return localStorage.getItem(STORAGE_KEY) ?? undefined;
	} catch {
		return undefined;
	}
}

function keepLastInput(id: string): void {
	try {
		localStorage.setItem(STORAGE_KEY, id);
	} catch {
		// With storage blocked, the input is picked again next time.
	}
}

/** Listens to an audio input, and records it to the library's takes. */
export class Recorder {
	readonly #library: Pick<TakeLibrary, 'record' | 'finish'>;
	readonly #input: AudioInput;
	#status = $state.raw<AudioInputStatus>({ state: 'idle', devices: [] });
	#level = $state(0);
	#recent = $state.raw<readonly number[]>([]);
	#frames = $state(0);
	#sampleRate = $state(1);
	#isRecording = $state(false);
	/** Whether the take has stopped and is still being saved. */
	#isEnding = false;
	#isSilent = $state(false);
	#isRunning = $state(false);
	#hasFailed = $state(false);
	#isReady = $state(false);
	#hasHeard = false;
	/** Whether the visitor picked the input, which then stays when another one is plugged in. */
	#hasPicked = false;
	/** Whether the FM-1 was plugged in during a take, which it is opened after. */
	#isFm1Waiting = false;
	#device: string | undefined;
	#node: AudioWorkletNode | undefined;
	#source: AudioNode | null = null;
	#take: Promise<void> | undefined;
	#clock = new SoundClock(1);
	#notes: NoteTaker | undefined;
	#isClosed = false;

	constructor(library: Pick<TakeLibrary, 'record' | 'finish'>, input: typeof createAudioInput = createAudioInput) {
		this.#library = library;
		this.#input = input({ stereo: true, onStatus: (status) => this.#follow(status) });
	}

	get status(): AudioInputStatus {
		return this.#status;
	}

	/** The name of the open input. */
	get deviceName(): string | undefined {
		return this.#status.devices.find(({ id }) => id === this.#status.device)?.name;
	}

	/** How loud the sound is now, from 0 to 1. */
	get level(): number {
		return this.#level;
	}

	/** Whether sound can come in. A browser may hold it back until the first press on the page. */
	get isRunning(): boolean {
		return this.#isRunning;
	}

	/** Whether the input opened but its sound cannot be read. */
	get hasFailed(): boolean {
		return this.#hasFailed;
	}

	/** The loudest sample of each of the last stretches of the take, from 0 to 1. */
	get recent(): readonly number[] {
		return this.#recent;
	}

	/** How long the take is so far. */
	get seconds(): number {
		return this.#frames / this.#sampleRate;
	}

	get isRecording(): boolean {
		return this.#isRecording;
	}

	/** Whether a take can start. */
	get isReady(): boolean {
		return this.#isReady;
	}

	/** Whether a take went on for a while and this input has sent no sound yet. */
	get isSilent(): boolean {
		return this.#isSilent;
	}

	/** Opens the input. The browser may ask the visitor first. */
	async open(): Promise<void> {
		if (this.#isClosed) return;
		const last = readLastInput();
		const { state, devices, device } = await this.#input.open(last);
		if (state !== 'listening') return;
		// Browsers name the inputs only once one is allowed.
		const wanted = pickInput(devices, last);
		const canChange = !this.#hasPicked && !this.#isRecording && !this.#isEnding;
		if (wanted && wanted !== device && canChange) await this.#input.open(wanted);
	}

	/** Changes to the input the visitor picked. */
	async pick(id: string): Promise<void> {
		this.#hasPicked = true;
		keepLastInput(id);
		await this.#input.open(id);
	}

	/** Lets sound in where the browser waited for a press on the page. Call it from one. */
	async resume(): Promise<void> {
		const context = this.#source?.context as AudioContext | undefined;
		if (context?.state !== 'closed') await context?.resume().catch(() => {});
	}

	/** Records until `stop`. `listen` calls its listener for each note to keep with the take, and returns how to stop. */
	async start(listen?: (listener: NoteListener) => () => void): Promise<void> {
		await Promise.race([this.resume(), sleep(RESUME_WAIT)]);
		const node = this.#node;
		if (!node || this.#isClosed || this.#isRecording || this.#isEnding) return;
		if (node.context.state !== 'running') {
			this.#hasFailed = true;
			return;
		}
		const { port1, port2 } = new MessageChannel();
		this.#frames = 0;
		this.#recent = [];
		this.#sampleRate = node.context.sampleRate;
		this.#isRecording = true;
		const notes = new NoteTaker(this.#clock);
		this.#notes = notes;
		const stopListening = listen?.((note) => notes.hear(note));
		// The first sounds wait in the channel until the file is open.
		node.port.postMessage({ sound: port2 } satisfies RecorderMessage, [port2]);
		this.#take = this.#library
			.record(this.#sampleRate, port1, (seconds) => notes.finish(seconds))
			.then(() => {
				stopListening?.();
				this.#notes = undefined;
				// The library ends a take itself when there is no more room.
				node.port.postMessage('stop' satisfies RecorderMessage);
				this.#isRecording = this.#isEnding = false;
				const fm1 = pickInput(this.#status.devices, undefined);
				if (this.#isFm1Waiting && fm1 && !this.#isClosed) void this.#input.open(fm1);
				this.#isFm1Waiting = false;
			});
		await this.#take;
	}

	async stop(): Promise<void> {
		if (!this.#isRecording) return;
		this.#isRecording = false;
		this.#isEnding = true;
		this.#node?.port.postMessage('stop' satisfies RecorderMessage);
		const late = setTimeout(() => void this.#library.finish(), END_WAIT);
		await this.#take;
		clearTimeout(late);
	}

	/** Ends the take and lets go of the input, also when saving the take goes on for longer. */
	async close(): Promise<void> {
		this.#isClosed = true;
		await Promise.race([this.stop(), sleep(END_WAIT)]);
		this.#input.close();
	}

	#follow(status: AudioInputStatus): void {
		const before = this.#status;
		this.#status = status;
		if (status.device) this.#device = status.device;
		if (this.#input.source !== this.#source) {
			// What was recorded so far is saved.
			void this.stop();
			void this.#connect(this.#input.source);
		}
		if (this.#isClosed) return;

		const wasHere = (id: string) => before.devices.some((device) => device.id === id);
		const isNew = (id: string | undefined) =>
			id !== undefined && status.devices.some((device) => device.id === id) && !wasHere(id);
		const fm1 = pickInput(status.devices, undefined);
		// The first list comes from `open`, which picks for itself.
		if (before.devices.length === 0) return;
		if (this.#isRecording) {
			this.#isFm1Waiting ||= isNew(fm1) && !this.#hasPicked;
			return;
		}
		if (status.state === 'lost' && isNew(this.#device)) void this.#input.open(this.#device);
		else if ((status.state === 'listening' && !this.#hasPicked) || status.state === 'lost')
			if (isNew(fm1)) void this.#input.open(fm1);
	}

	/** Measures another input in place of the last. */
	async #connect(source: AudioNode | null): Promise<void> {
		this.#source = source;
		this.#node = undefined;
		this.#level = 0;
		this.#hasHeard = this.#isSilent = this.#isRunning = this.#hasFailed = this.#isReady = false;
		if (!source) return;
		const context = source.context as AudioContext;
		context.addEventListener('statechange', () => {
			if (source !== this.#source) return;
			this.#isRunning = context.state === 'running';
			// A phone call can pause it.
			if (this.#isRecording) void this.resume();
		});
		try {
			await context.audioWorklet.addModule(workletUrl);
		} catch {
			this.#hasFailed = source === this.#source;
			return;
		}
		if (source !== this.#source) return;
		const node = new AudioWorkletNode(context, 'recorder');
		this.#clock = new SoundClock(context.sampleRate);
		node.port.onmessage = ({ data }: MessageEvent<LevelMessage>) => {
			if (source === this.#source) this.#measure(data);
		};
		source.connect(node);
		// It sends out silence. A browser may leave out a node that leads nowhere.
		node.connect(context.destination);
		this.#node = node;
		this.#isReady = true;
		this.#isRunning = context.state === 'running';
	}

	#measure({ peak, frames, endFrame, endedAt, isRecorded }: LevelMessage): void {
		this.#clock.hear(endFrame, endedAt);
		// The last stretch of a take comes after Stop.
		if (isRecorded) this.#notes?.follow(endFrame - frames);
		this.#level = Math.max(peak, this.#level * LEVEL_FALL);
		if (peak >= SILENCE) {
			this.#hasHeard = true;
			this.#isSilent = false;
		}
		if (!isRecorded || !this.#isRecording) return;
		this.#frames += frames;
		this.#recent = [...this.#recent, peak].slice(-RECENT);
		if (!this.#hasHeard && this.seconds >= SILENT_AFTER) this.#isSilent = true;
	}
}
