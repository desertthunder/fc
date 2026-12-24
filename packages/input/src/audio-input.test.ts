import { describe, expect, it, vi } from 'vitest';
import { type AudioInputStatus, createAudioInput } from './audio-input';

const fakeStream = (deviceId = 'mic', sampleRate: number | undefined = 48_000) => {
	const ended: (() => void)[] = [];
	const track = {
		stop: vi.fn(),
		getSettings: () => ({ deviceId, sampleRate }),
		addEventListener: (_: string, listener: () => void) => ended.push(listener)
	};
	const stream = { getTracks: () => [track], getAudioTracks: () => [track] } as unknown as MediaStream;
	return { stream, track, end: () => ended.forEach((listener) => listener()) };
};

const refusal = (name: string) => Object.assign(new Error(name), { name });

const setup = (
	getUserMedia: (constraints: MediaStreamConstraints) => Promise<MediaStream>,
	options: { stereo?: boolean } = {}
) => {
	const statuses: AudioInputStatus[] = [];
	const contexts: { sampleRate: number; close: ReturnType<typeof vi.fn> }[] = [];
	const plugged = [
		{ kind: 'audioinput', deviceId: 'mic', label: 'Microphone' },
		{ kind: 'audiooutput', deviceId: 'out', label: 'Speakers' }
	];
	let onChange: (() => void) | undefined;
	const input = createAudioInput({
		...options,
		onStatus: (status) => statuses.push(status),
		devices: {
			getUserMedia: (constraints = {}) => getUserMedia(constraints),
			enumerateDevices: () => Promise.resolve(plugged as MediaDeviceInfo[]),
			addEventListener: (_: string, listener: unknown) => (onChange = listener as () => void),
			removeEventListener: () => (onChange = undefined)
		},
		createContext: ({ sampleRate = 44_100 }) => {
			const context = {
				sampleRate,
				state: 'running',
				close: vi.fn(() => Promise.resolve()),
				createAnalyser: () => ({ fftSize: 2048, getFloatTimeDomainData: (samples: Float32Array) => samples.fill(0.5) }),
				createMediaStreamSource: () => ({ connect: () => {} })
			};
			contexts.push(context);
			return context as unknown as AudioContext;
		}
	});
	return { input, statuses, contexts, plugged, change: () => onChange?.(), watching: () => onChange !== undefined };
};

describe('createAudioInput', () => {
	it('asks for nothing until it is opened', () => {
		const ask = vi.fn(() => Promise.resolve(fakeStream().stream));
		const { input } = setup(ask);
		expect(input.read()).toBeNull();
		expect(ask).not.toHaveBeenCalled();
	});

	it('listens to the sound as it is, at the rate of the input, and names the inputs', async () => {
		const ask = vi.fn<(constraints: MediaStreamConstraints) => Promise<MediaStream>>(() =>
			Promise.resolve(fakeStream('mic', 96_000).stream)
		);
		const { input, statuses } = setup(ask);
		await input.open('cable');
		expect(ask).toHaveBeenCalledWith({
			audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, deviceId: { ideal: 'cable' } }
		});
		expect(statuses[0].state).toBe('asking');
		expect(input.status).toEqual({ state: 'listening', device: 'mic', devices: [{ id: 'mic', name: 'Microphone' }] });
		const frame = input.read();
		expect(frame?.sampleRate).toBe(96_000);
		expect(frame?.samples).toHaveLength(8192);
		expect(frame?.samples[0]).toBe(0.5);
	});

	it('asks for two channels when told to, and gives the sound as a node only while it listens', async () => {
		const ask = vi.fn<(constraints: MediaStreamConstraints) => Promise<MediaStream>>(() =>
			Promise.resolve(fakeStream().stream)
		);
		const { input } = setup(ask, { stereo: true });
		expect(input.source).toBeNull();
		await input.open();
		expect(ask.mock.calls[0][0].audio).toMatchObject({ channelCount: { ideal: 2 } });
		expect(input.source).not.toBeNull();
		input.close();
		expect(input.source).toBeNull();
	});

	it.each([
		['NotAllowedError', 'blocked'],
		['NotFoundError', 'none'],
		['NotReadableError', 'failed']
	])('turns %s into %s', async (name, state) => {
		const { input } = setup(() => Promise.reject(refusal(name)));
		expect((await input.open()).state).toBe(state);
		expect(input.read()).toBeNull();
	});

	it('says so when the browser has no audio input', async () => {
		vi.stubGlobal('navigator', {});
		expect((await createAudioInput().open()).state).toBe('unsupported');
		vi.unstubAllGlobals();
	});

	it('lets go of the input when closed', async () => {
		const { stream, track } = fakeStream();
		const { input, contexts, watching } = setup(() => Promise.resolve(stream));
		await input.open();
		input.close();
		expect(track.stop).toHaveBeenCalled();
		expect(contexts[0].close).toHaveBeenCalled();
		expect(watching()).toBe(false);
		expect(input.status.state).toBe('idle');
		expect(input.read()).toBeNull();
	});

	it('lets go of an input allowed after it was closed', async () => {
		const { stream, track } = fakeStream();
		let allow: (stream: MediaStream) => void = () => {};
		const { input, contexts } = setup(() => new Promise((resolve) => (allow = resolve)));
		const opening = input.open();
		input.close();
		allow(stream);
		await opening;
		expect(track.stop).toHaveBeenCalled();
		expect(contexts).toHaveLength(0);
		expect(input.status.state).toBe('idle');
	});

	it('changes from one input to another, and ignores the end of the first', async () => {
		const [first, second] = [fakeStream('mic'), fakeStream('cable')];
		const streams = [first.stream, second.stream];
		const { input } = setup(() => Promise.resolve(streams.shift()!));
		await input.open();
		await input.open('cable');
		expect(first.track.stop).toHaveBeenCalled();
		first.end();
		expect(input.status).toMatchObject({ state: 'listening', device: 'cable' });
	});

	it('says when the input is unplugged, and keeps the list of inputs up to date', async () => {
		const { stream, end } = fakeStream();
		const { input, plugged, change } = setup(() => Promise.resolve(stream));
		await input.open();
		plugged.push({ kind: 'audioinput', deviceId: 'cable', label: 'USB cable' });
		change();
		await vi.waitFor(() => expect(input.status.devices.map(({ name }) => name)).toEqual(['Microphone', 'USB cable']));
		end();
		expect(input.status.state).toBe('lost');
		expect(input.read()).toBeNull();
	});
});
