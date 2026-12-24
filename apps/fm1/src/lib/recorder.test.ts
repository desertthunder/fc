import type { AudioDevice, AudioInputOptions, AudioInputStatus } from '@fc/input';
import { beforeEach, expect, it, vi } from 'vitest';
import { pickInput, Recorder } from './recorder.svelte';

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
