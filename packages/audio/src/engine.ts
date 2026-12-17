import { midiToFrequency } from './clock';
import { pickSample, type SampleSource, type SoundSource } from './sampler';

/** `keys` is recorded piano where samples are loaded and a soft triangle where they are not, `bass` a sine, `pluck` a filtered saw for string instruments. */
export type Voice = 'keys' | 'bass' | 'pluck';

/** A group of sounds that can be silenced together, such as everything scheduled for one take. */
export type Bus = {
	readonly node: GainNode;
	/** Fade out quickly and disconnect. Sounds already scheduled on this bus are not heard. */
	stop(): void;
};

export type ToneOptions = {
	/** When to start, on the audio clock in seconds. Defaults to now. */
	time?: number;
	/** Length in seconds. Never shorter than 0.18. Defaults to 1.1. */
	duration?: number;
	voice?: Voice;
	/** Peak level, 0 to 1. Defaults to 0.22. */
	gain?: number;
	bus?: Bus;
};

export type ClickOptions = {
	time?: number;
	/** The first beat of a bar. */
	strong?: boolean;
	/** The first beat of a later group in the bar, such as beat 4 in 6/8: between a strong click and a beat. */
	accent?: boolean;
	/** Between the beats, as in a swung metronome: quieter than a beat. */
	offBeat?: boolean;
	bus?: Bus;
};
export type HitOptions = { time?: number; bus?: Bus };
export type SoundOptions = { time?: number; /** Level, where 1 is the recording as it is. */ gain?: number; bus?: Bus };

/** Just enough of a document to follow tab visibility. */
type VisibilitySource = Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'>;

export type AudioEngineOptions = {
	/** Makes the audio context. Defaults to the browser's `AudioContext`. Pass your own in tests or for offline rendering. */
	createContext?: () => AudioContext;
	/** Watched so audio resumes when the tab is shown again. Defaults to the global `document`, when there is one. */
	document?: VisibilitySource;
	/** Fetches a sample file. Defaults to the global `fetch`. */
	fetch?: (url: string) => Promise<{ ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>;
};

export type AudioEngine = {
	/** The audio context, once `unlock` has made it. */
	readonly context: AudioContext | null;
	/** True once audio has been unlocked and the context is running. */
	readonly ready: boolean;
	/**
	 * Make or resume the audio context. Browsers only allow this from a user gesture, so call it from a click, tap or
	 * key press. Returns false when the browser has no Web Audio.
	 */
	unlock(): boolean;
	/** The audio clock in seconds, or 0 before `unlock`. */
	now(): number;
	/** Delay between scheduling a sound and hearing it, in seconds. */
	latency(): number;
	/** A new group routed to the output. */
	bus(): Bus;
	/**
	 * Give the `keys` voice recorded notes to play. Files are fetched straight away and decoded once audio is
	 * unlocked, so the promise settles after both. A file that fails to load is skipped, and notes with no
	 * recording nearby keep using the synth. Safe to call again with more notes.
	 */
	loadSamples(samples: readonly SampleSource[]): Promise<void>;
	/**
	 * Load named one-shot recordings, such as a drum hit, to play with `sound`. Like `loadSamples`, files are
	 * fetched now and decoded once audio is unlocked, and a file that fails is skipped.
	 */
	loadSounds(sounds: readonly SoundSource[]): Promise<void>;
	/**
	 * Play a named recording from its attack. Returns false, and plays nothing, when it is not loaded, so the caller
	 * can fall back to a synth sound.
	 */
	sound(name: string, options?: SoundOptions): boolean;
	/** Whether a recording is loaded close enough to play this note. */
	hasSample(midi: number): boolean;
	/** Play a pitched note. Does nothing before `unlock`. */
	tone(midi: number, options?: ToneOptions): void;
	/** Play a metronome click. Does nothing before `unlock`. */
	click(options?: ClickOptions): void;
	/** Play a short burst of noise, for rhythm drills. Does nothing before `unlock`. */
	hit(options?: HitOptions): void;
	/** Close the context and stop watching the tab. */
	dispose(): void;
};

const MASTER_LEVEL = 0.8;
const SILENT = 0.0001;
const SHORTEST_TONE = 0.18;
const CLICK_STRONG = { frequency: 1568, level: 0.16 };
const CLICK_ACCENT = { frequency: 1318, level: 0.12 };
const CLICK_WEAK = { frequency: 1046, level: 0.09 };
const CLICK_OFF_BEAT = { frequency: 1046, level: 0.045 };
const NOISE_SECONDS = 0.06;
/** Recordings peak well below full scale, so they are turned up to sit level with the synth voices. */
const SAMPLE_LEVEL = 4;
/** How long a recorded note takes to fade once its time is up, in seconds. */
const SAMPLE_RELEASE = 0.3;

const defaultContext = (): AudioContext | null => {
	const scope = globalThis as typeof globalThis & { webkitAudioContext?: typeof AudioContext };
	const Context = scope.AudioContext ?? scope.webkitAudioContext;
	return Context ? new Context() : null;
};

/**
 * One shared Web Audio output with the handful of sounds the apps need.
 *
 * Nothing is created until `unlock` is called from a user gesture. After that the engine resumes the context
 * whenever the tab becomes visible again, because browsers may suspend it while the tab is hidden.
 */
export const createAudioEngine = (options: AudioEngineOptions = {}): AudioEngine => {
	const visibility = options.document ?? (typeof document === 'undefined' ? undefined : document);
	let context: AudioContext | null = null;
	let master: GainNode | null = null;
	let noise: AudioBuffer | null = null;
	const load = options.fetch ?? ((url: string) => fetch(url));
	/** Sample files that have arrived but cannot be decoded until there is a context. */
	const fetched = new Map<string, ArrayBuffer>();
	/** Decoded recordings, by id: `note:60` for a piano note, `sound:kick` for a named sound. */
	const buffers = new Map<string, AudioBuffer>();
	/** The piano notes that have a recording. */
	const notes = new Set<number>();
	const trims = new Map<string, { offset: number; gain: number }>();
	const noteId = (midi: number) => `note:${midi}`;
	const soundId = (name: string) => `sound:${name}`;
	let decoding: Promise<void> = Promise.resolve();
	let waiting: (() => void)[] = [];

	const decodeFetched = () => {
		decoding = decoding.then(async () => {
			const ctx = context;
			if (!ctx) return;
			const pending = [...fetched];
			fetched.clear();
			await Promise.all(
				pending.map(async ([id, data]) => {
					try {
						buffers.set(id, await ctx.decodeAudioData(data));
						if (id.startsWith('note:')) notes.add(Number(id.slice(5)));
					} catch {
						// A file the browser cannot decode is left out, and that note keeps the synth.
					}
				})
			);
		});
		return decoding;
	};

	const resume = () => {
		// 'interrupted' is Safari's state after a phone call or a switch to another app.
		if (context && context.state !== 'running' && context.state !== 'closed') context.resume().catch(() => {});
	};
	const onVisibility = () => {
		if (visibility?.visibilityState === 'visible') resume();
	};

	const unlock = () => {
		if (!context) {
			context = options.createContext ? options.createContext() : defaultContext();
			if (!context) return false;
			master = context.createGain();
			master.gain.value = MASTER_LEVEL;
			master.connect(context.destination);
			// A short burst of white noise that fades out, made once and reused for every hit.
			noise = context.createBuffer(1, Math.ceil(context.sampleRate * NOISE_SECONDS), context.sampleRate);
			const samples = noise.getChannelData(0);
			for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
			visibility?.addEventListener('visibilitychange', onVisibility);
			void decodeFetched().then(() => {
				for (const done of waiting) done();
				waiting = [];
			});
		}
		resume();
		return true;
	};

	const out = (bus?: Bus) => bus?.node ?? master!;

	/** Fetch files that are not loaded yet, then decode them now or as soon as audio is unlocked. */
	const loadFiles = async (files: { id: string; url: string }[]) => {
		await Promise.all(
			files
				.filter((file) => !buffers.has(file.id) && !fetched.has(file.id))
				.map(async (file) => {
					try {
						const response = await load(file.url);
						if (response.ok) fetched.set(file.id, await response.arrayBuffer());
					} catch {
						// Offline or missing: the synth covers for it.
					}
				})
		);
		if (context) await decodeFetched();
		else await new Promise<void>((done) => waiting.push(done));
	};

	return {
		get context() {
			return context;
		},
		get ready() {
			return context?.state === 'running';
		},
		unlock,
		now: () => context?.currentTime ?? 0,
		latency: () => context?.outputLatency || context?.baseLatency || 0,
		bus() {
			if (!context || !master) throw new Error('Call unlock() before making a bus');
			const ctx = context;
			const node = ctx.createGain();
			node.connect(master);
			return {
				node,
				stop() {
					node.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
					setTimeout(() => node.disconnect(), 300);
				}
			};
		},
		loadSamples: (samples) => loadFiles(samples.map((sample) => ({ id: noteId(sample.midi), url: sample.url }))),
		loadSounds(sounds) {
			for (const sound of sounds) trims.set(sound.name, { offset: sound.offset ?? 0, gain: sound.gain ?? 1 });
			return loadFiles(sounds.map((sound) => ({ id: soundId(sound.name), url: sound.url })));
		},
		sound(name, { time, gain = 1, bus } = {}) {
			const buffer = buffers.get(soundId(name));
			if (!context || !buffer) return false;
			const trim = trims.get(name) ?? { offset: 0, gain: 1 };
			const source = context.createBufferSource();
			const level = context.createGain();
			source.buffer = buffer;
			level.gain.value = gain * trim.gain;
			source.connect(level);
			level.connect(out(bus));
			// Skip the silence before the attack, so the sound lands on the beat it was scheduled for.
			source.start(time ?? context.currentTime, trim.offset);
			return true;
		},
		hasSample: (midi) => pickSample(midi, notes) !== null,
		tone(midi, { time, duration = 1.1, voice = 'keys', gain = 0.22, bus } = {}) {
			if (!context) return;
			const start = time ?? context.currentTime;
			const length = Math.max(duration, SHORTEST_TONE);
			const sample = voice === 'keys' ? pickSample(midi, notes) : null;
			if (sample) {
				// A recorded note, held for its length and then faded, the way a damper stops a string.
				const source = context.createBufferSource();
				const envelope = context.createGain();
				source.buffer = buffers.get(noteId(sample.midi)) ?? null;
				source.playbackRate.value = sample.rate;
				envelope.gain.setValueAtTime(gain * SAMPLE_LEVEL, start);
				envelope.gain.setValueAtTime(gain * SAMPLE_LEVEL, start + length);
				envelope.gain.exponentialRampToValueAtTime(SILENT, start + length + SAMPLE_RELEASE);
				source.connect(envelope);
				envelope.connect(out(bus));
				source.start(start);
				source.stop(start + length + SAMPLE_RELEASE + 0.05);
				return;
			}
			const frequency = midiToFrequency(midi);
			const oscillator = context.createOscillator();
			const envelope = context.createGain();
			oscillator.frequency.value = frequency;
			if (voice === 'pluck') {
				// A saw through a low-pass filter that closes quickly, like a plucked string losing its brightness.
				oscillator.type = 'sawtooth';
				const filter = context.createBiquadFilter();
				filter.type = 'lowpass';
				filter.frequency.setValueAtTime(Math.min(frequency * 6, 6000), start);
				filter.frequency.exponentialRampToValueAtTime(Math.max(frequency * 1.5, 200), start + 0.35);
				oscillator.connect(filter);
				filter.connect(envelope);
			} else {
				oscillator.type = voice === 'bass' ? 'sine' : 'triangle';
				oscillator.connect(envelope);
			}
			envelope.gain.setValueAtTime(SILENT, start);
			envelope.gain.exponentialRampToValueAtTime(gain, start + 0.008);
			envelope.gain.exponentialRampToValueAtTime(SILENT, start + length);
			envelope.connect(out(bus));
			oscillator.start(start);
			oscillator.stop(start + length + 0.05);
		},
		click({ time, strong = false, accent = false, offBeat = false, bus } = {}) {
			if (!context) return;
			const start = time ?? context.currentTime;
			const { frequency, level } = strong
				? CLICK_STRONG
				: accent
					? CLICK_ACCENT
					: offBeat
						? CLICK_OFF_BEAT
						: CLICK_WEAK;
			const oscillator = context.createOscillator();
			const envelope = context.createGain();
			oscillator.type = 'square';
			oscillator.frequency.value = frequency;
			envelope.gain.setValueAtTime(level, start);
			envelope.gain.exponentialRampToValueAtTime(SILENT, start + 0.04);
			oscillator.connect(envelope);
			envelope.connect(out(bus));
			oscillator.start(start);
			oscillator.stop(start + 0.05);
		},
		hit({ time, bus } = {}) {
			if (!context || !noise) return;
			const source = context.createBufferSource();
			const filter = context.createBiquadFilter();
			const level = context.createGain();
			source.buffer = noise;
			filter.type = 'bandpass';
			filter.frequency.value = 2200;
			level.gain.value = 0.5;
			source.connect(filter);
			filter.connect(level);
			level.connect(out(bus));
			source.start(time ?? context.currentTime);
		},
		dispose() {
			visibility?.removeEventListener('visibilitychange', onVisibility);
			if (context && context.state !== 'closed') context.close().catch(() => {});
			context = null;
			master = null;
			noise = null;
			fetched.clear();
			buffers.clear();
			notes.clear();
		}
	};
};
