/**
 * What the screen should say about the audio input.
 *
 * - `idle`: not opened, or closed again
 * - `asking`: waiting for the browser, which may be showing a permission prompt
 * - `listening`: sound is arriving
 * - `blocked`: the person, the browser or the system refused the input
 * - `none`: no microphone or audio interface is plugged in
 * - `failed`: there is an input but it would not open, often because another app holds it
 * - `lost`: the input was unplugged or its permission taken back while it was open
 * - `unsupported`: this browser cannot give a page an audio input
 */
export type AudioInputState = 'idle' | 'asking' | 'listening' | 'blocked' | 'none' | 'failed' | 'lost' | 'unsupported';

export type AudioDevice = { id: string; name: string };

export type AudioInputStatus = {
	state: AudioInputState;
	/** Every input there is to choose from. Empty until one has been allowed, since browsers hide the names before. */
	devices: AudioDevice[];
	/** The id of the input being listened to. */
	device?: string;
};

/** A stretch of the latest sound. */
export type AudioFrame = { samples: Float32Array<ArrayBuffer>; sampleRate: number };

export type AudioInputOptions = {
	/** Called every time the status changes, including when a device is plugged in or removed. */
	onStatus?: (status: AudioInputStatus) => void;
	/** Defaults to `navigator.mediaDevices`, which is missing on a page not served over HTTPS. */
	devices?: Pick<MediaDevices, 'getUserMedia' | 'enumerateDevices' | 'addEventListener' | 'removeEventListener'>;
	/** Defaults to a new `AudioContext`. */
	createContext?: (options: AudioContextOptions) => AudioContext;
	/** Asks for two channels. Without it the browser may mix them into one. */
	stereo?: boolean;
};

export type AudioInput = {
	/** The latest status. */
	readonly status: AudioInputStatus;
	/**
	 * Ask for an audio input and listen to it, in place of any input already open. Never rejects. The sound is only
	 * read here: it is not played, kept or sent.
	 *
	 * @param device The id of the input to prefer. Without it, or once it is gone, the browser picks.
	 */
	open(device?: string): Promise<AudioInputStatus>;
	/** The latest sound, about a twelfth of a second or a little more. `null` unless listening. */
	read(): AudioFrame | null;
	/** The sound as a node of the input's own audio context, to connect to other nodes. `null` unless listening. */
	readonly source: AudioNode | null;
	/** Stop listening and let go of the input, so the browser's recording mark goes away. */
	close(): void;
};

/** Browsers clean up speech by default, which bends and gates a ringing string. */
const UNTOUCHED = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
/** Samples read at once. A fast interface needs more of them for the same length of sound. */
const FRAME = 4096;
const FAST_RATE = 50_000;

const STATE_BY_ERROR: Record<string, AudioInputState> = {
	NotAllowedError: 'blocked',
	SecurityError: 'blocked',
	NotFoundError: 'none'
};

/** Listen to a microphone or an audio interface, one at a time. */
export const createAudioInput = (options: AudioInputOptions = {}): AudioInput => {
	const media = options.devices ?? (typeof navigator === 'undefined' ? undefined : navigator.mediaDevices);
	const createContext = options.createContext ?? ((settings) => new AudioContext(settings));
	let status: AudioInputStatus = { state: 'idle', devices: [] };
	let stream: MediaStream | null = null;
	let context: AudioContext | null = null;
	let source: AudioNode | null = null;
	let analyser: AnalyserNode | null = null;
	/** Counts calls to `open` and `close`, so an answer to an older call is thrown away. */
	let turn = 0;

	const setStatus = (change: Partial<AudioInputStatus>) => {
		status = { ...status, ...change };
		options.onStatus?.(status);
		return status;
	};

	const letGo = (held: MediaStream) => held.getTracks().forEach((track) => track.stop());

	const release = () => {
		if (stream) letGo(stream);
		context?.close().catch(() => {});
		stream = context = source = analyser = null;
	};

	const listDevices = async (): Promise<AudioDevice[]> => {
		const all = await media!.enumerateDevices().catch(() => []);
		return all
			.filter((device) => device.kind === 'audioinput' && device.deviceId)
			.map((device, index) => ({ id: device.deviceId, name: device.label || `Input ${index + 1}` }));
	};

	const refreshDevices = async () => {
		const mine = turn;
		const devices = await listDevices();
		if (mine === turn) setStatus({ devices });
	};
	const onDeviceChange = () => void refreshDevices();

	const connect = (opened: MediaStream, sampleRate?: number) => {
		context = createContext(sampleRate ? { sampleRate } : {});
		analyser = context.createAnalyser();
		analyser.fftSize = context.sampleRate > FAST_RATE ? 2 * FRAME : FRAME;
		source = context.createMediaStreamSource(opened);
		source.connect(analyser);
	};

	return {
		get status() {
			return status;
		},
		get source() {
			return source;
		},
		async open(device) {
			const mine = ++turn;
			release();
			if (!media) return setStatus({ state: 'unsupported' });
			setStatus({ state: 'asking', device: undefined });
			let opened: MediaStream;
			try {
				opened = await media.getUserMedia({
					audio: {
						...UNTOUCHED,
						...(options.stereo ? { channelCount: { ideal: 2 } } : {}),
						...(device ? { deviceId: { ideal: device } } : {})
					}
				});
			} catch (error) {
				if (mine !== turn) return status;
				return setStatus({ state: STATE_BY_ERROR[(error as Error).name] ?? 'failed' });
			}
			if (mine !== turn) {
				letGo(opened);
				return status;
			}
			stream = opened;
			const [track] = opened.getAudioTracks();
			const settings = track.getSettings();
			try {
				// Firefox refuses an input whose rate differs from the context's, so the context takes the input's rate.
				connect(opened, settings.sampleRate);
			} catch {
				release();
				return setStatus({ state: 'failed' });
			}
			track.addEventListener('ended', () => {
				if (mine !== turn) return;
				release();
				setStatus({ state: 'lost', device: undefined });
			});
			media.addEventListener('devicechange', onDeviceChange);
			setStatus({ state: 'listening', device: settings.deviceId });
			const devices = await listDevices();
			return mine === turn ? setStatus({ devices }) : status;
		},
		read() {
			if (!context || !analyser) return null;
			// A phone call or a switch to another app can pause it.
			if (context.state !== 'running') context.resume().catch(() => {});
			const samples = new Float32Array(analyser.fftSize);
			analyser.getFloatTimeDomainData(samples);
			return { samples, sampleRate: context.sampleRate };
		},
		close() {
			turn++;
			release();
			media?.removeEventListener('devicechange', onDeviceChange);
			setStatus({ state: 'idle', device: undefined });
		}
	};
};
