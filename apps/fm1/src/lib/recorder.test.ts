import type { AudioDevice, AudioInputOptions, AudioInputStatus, NoteEvent } from '@fc/input';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LevelMessage } from './recorder-worklet';
import { pickInput, Recorder } from './recorder.svelte';
import type { TakeLibrary } from './take-library.svelte';

const MIC = { id: 'mic', name: 'Built-in Microphone' };
const HEADSET = { id: 'headset', name: 'Headset' };
const FM1 = { id: 'usb', name: 'FM-1 (USB sound)' };

/** A computer to plug inputs into. The browser picks the first one when asked for none, or for one that is gone. */
const setup = (...plugged: AudioDevice[]) => {
	let status: AudioInputStatus = { state: 'idle', devices: [] };
	let tell: AudioInputOptions['onStatus'];
	const change = (next: Partial<AudioInputStatus>) => {
		status = { ...status, ...next };
		tell?.(status);
		return status;
	};
	const open = vi.fn((id?: string) => {
		const device = plugged.find((each) => each.id === id) ?? plugged[0];
		return Promise.resolve(change({ state: 'listening', device: device.id, devices: [...plugged] }));
	});
	const recorder = new Recorder({ record: () => Promise.resolve(), finish: () => Promise.resolve() }, (options) => {
		tell = options?.onStatus;
		return {
			get status() {
				return status;
			},
			source: null,
			read: () => null,
			close: () => {},
			open
		};
	});
	return {
		recorder,
		open,
		plug: (device: AudioDevice) => {
			plugged.push(device);
			change({ devices: [...plugged] });
		},
		unplug: ({ id }: AudioDevice) => {
			plugged = plugged.filter((device) => device.id !== id);
			if (status.device === id) change({ state: 'lost', device: undefined });
			change({ devices: [...plugged] });
		}
	};
};

let saved: Map<string, string>;
beforeEach(() => {
	saved = new Map();
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => saved.get(key) ?? null,
		setItem: (key: string, value: string) => saved.set(key, value)
	});
	return () => vi.unstubAllGlobals();
});

it('picks the FM-1, or else the input picked last', () => {
	expect(pickInput([MIC, { id: 'default', name: 'Default - FM-1' }, FM1], 'mic')).toBe('usb');
	expect(pickInput([MIC, { id: 'line', name: 'Backline' }], undefined)).toBe('line');
	expect(pickInput([MIC, HEADSET], 'headset')).toBe('headset');
	expect(pickInput([MIC], 'headset')).toBeUndefined();
});

it('opens the FM-1 when the browser picked another input', async () => {
	const { recorder } = setup(MIC, FM1);
	await recorder.open();
	expect(recorder.deviceName).toBe(FM1.name);
});

it('changes to the FM-1 when it is plugged in, unless the visitor picked an input', async () => {
	const first = setup(MIC, HEADSET);
	await first.recorder.open();
	first.plug(FM1);
	expect(first.recorder.status.device).toBe('usb');

	const second = setup(MIC, HEADSET);
	await second.recorder.open();
	await second.recorder.pick('headset');
	second.plug(FM1);
	expect(second.recorder.status.device).toBe('headset');
});

it('does not go on with another input when the FM-1 is unplugged, and opens it when it is back', async () => {
	const { recorder, open, plug, unplug } = setup(MIC, FM1);
	await recorder.open();
	open.mockClear();
	unplug(FM1);
	expect(recorder.status.state).toBe('lost');
	expect(open).not.toHaveBeenCalled();
	plug(FM1);
	expect(recorder.status).toMatchObject({ state: 'listening', device: 'usb' });
});

/** An open input whose audio thread is a stand-in: `hear` sends what it would send for each stretch of sound. */
const setupSound = async (...plugged: AudioDevice[]) => {
	const messages: unknown[] = [];
	const nodes: {
		port: { onmessage?: (event: { data: LevelMessage }) => void; postMessage: (data: unknown) => void };
	}[] = [];
	vi.stubGlobal(
		'AudioWorkletNode',
		class {
			port = { postMessage: (data: unknown) => messages.push(data) };
			connect = () => {};
			constructor(readonly context: unknown) {
				nodes.push(this);
			}
		}
	);
	/** How many frames the audio thread has measured. */
	let sound = 0;
	let endTake = () => {};
	const finish = vi.fn(() => Promise.resolve(endTake()));
	const record = vi.fn<TakeLibrary['record']>(() => new Promise<void>((resolve) => (endTake = resolve)));
	let status: AudioInputStatus = { state: 'idle', devices: [] };
	let source: AudioNode | null = null;
	let tell: AudioInputOptions['onStatus'];
	const change = (next: Partial<AudioInputStatus>) => {
		status = { ...status, ...next };
		tell?.(status);
		return status;
	};
	const close = vi.fn();
	const open = vi.fn((id?: string) => {
		const context = {
			state: 'running',
			sampleRate: 44_100,
			resume: () => Promise.resolve(),
			addEventListener: () => {},
			audioWorklet: { addModule: () => Promise.resolve() }
		};
		source = { context, connect: () => {} } as unknown as AudioNode;
		return Promise.resolve(change({ state: 'listening', device: id ?? plugged[0].id, devices: [...plugged] }));
	});
	const recorder = new Recorder({ record, finish }, (options) => {
		tell = options?.onStatus;
		return {
			get status() {
				return status;
			},
			get source() {
				return source;
			},
			read: () => null,
			close,
			open
		};
	});
	await recorder.open();
	await vi.waitFor(() => expect(recorder.isReady).toBe(true));
	return {
		recorder,
		messages,
		record,
		finish,
		open,
		close,
		endTake: () => endTake(),
		hear: (peak: number, seconds: number) =>
			nodes
				.at(-1)
				?.port.onmessage?.({
					data: {
						peak,
						frames: seconds * 44_100,
						endFrame: (sound += seconds * 44_100),
						endedAt: Date.now(),
						isRecorded: true
					}
				}),
		plug: (device: AudioDevice) => {
			plugged.push(device);
			change({ devices: [...plugged] });
		},
		unplug: () => {
			source = null;
			change({ state: 'lost', device: undefined });
		}
	};
};

describe('a take', () => {
	it('says that no sound comes after a while, until some does', async () => {
		const { recorder, record, hear } = await setupSound(FM1);
		void recorder.start();
		await vi.waitFor(() => expect(record).toHaveBeenCalled());
		hear(0, 2);
		expect(recorder.isSilent).toBe(false);
		hear(0, 1);
		expect(recorder.isSilent).toBe(true);
		expect(recorder.seconds).toBe(3);
		hear(0.5, 1);
		expect(recorder.isSilent).toBe(false);
	});

	it('hands over the notes that were played, and stops listening when it ends', async () => {
		const { recorder, record, hear, endTake } = await setupSound(FM1);
		const stopListening = vi.fn();
		let play: (note: NoteEvent) => void = () => {};
		void recorder.start((listener) => {
			play = listener;
			return stopListening;
		});
		await vi.waitFor(() => expect(record).toHaveBeenCalled());
		const time = performance.now();
		play({ type: 'on', midi: 60, time, source: 'midi' });
		play({ type: 'off', midi: 60, time: time + 500, source: 'midi' });
		hear(0.5, 1);
		void recorder.stop();
		const notesOf = record.mock.calls[0][2];
		expect(notesOf(2)).toMatchObject([{ pitch: 60, length: 0.5 }]);
		expect(stopListening).not.toHaveBeenCalled();
		endTake();
		await vi.waitFor(() => expect(stopListening).toHaveBeenCalledOnce());
	});

	it('is finished when the input is unplugged, since the audio thread cannot end it', async () => {
		const { recorder, record, finish, unplug } = await setupSound(FM1);
		void recorder.start();
		await vi.waitFor(() => expect(record).toHaveBeenCalled());
		unplug();
		expect(recorder.isRecording).toBe(false);
		await vi.waitFor(() => expect(finish).toHaveBeenCalled());
	});

	it('goes on with its input when the FM-1 is plugged in, which opens after it', async () => {
		const { recorder, record, open, plug, endTake } = await setupSound(MIC);
		void recorder.start();
		await vi.waitFor(() => expect(record).toHaveBeenCalled());
		plug(FM1);
		expect(recorder.isRecording).toBe(true);
		expect(open).toHaveBeenCalledTimes(1);
		void recorder.stop();
		endTake();
		await vi.waitFor(() => expect(open).toHaveBeenLastCalledWith('usb'));
	});

	it('does not keep the input open after the page, however long it takes to save', async () => {
		const { recorder, record, open, close } = await setupSound(FM1);
		record.mockImplementation(() => new Promise(() => {}));
		void recorder.start();
		await vi.waitFor(() => expect(record).toHaveBeenCalled());
		await recorder.close();
		expect(close).toHaveBeenCalled();
		await recorder.open();
		expect(open).toHaveBeenCalledTimes(1);
	});
});
