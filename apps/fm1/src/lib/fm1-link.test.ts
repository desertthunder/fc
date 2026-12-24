import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Fm1Link } from './fm1-link.svelte';
import { BACKLINE_NOTE_MAP, STOCK_NOTE_MAP } from './note-map';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

type Port = { name: string; state: string; onmidimessage?: (event: { data: number[]; timeStamp: number }) => void };

/** A browser with MIDI devices, and storage that lasts from one link to the next. */
function createBrowser(...names: string[]) {
	const portOf = (name: string): [string, Port] => [name, { name, state: 'connected' }];
	const inputs = new Map(names.map(portOf));
	const access = { inputs, onstatechange: undefined as (() => void) | undefined };
	// A time of 0 would read as no time.
	vi.advanceTimersByTime(1000);
	const kept = new Map<string, string>();
	const storage = {
		getItem: (key: string) => kept.get(key) ?? null,
		setItem: (key: string, value: string) => void kept.set(key, value)
	};
	let permission = 'prompt';
	const navigator = {
		requestMIDIAccess: () => Promise.resolve(access as unknown as MIDIAccess),
		permissions: { query: () => Promise.resolve({ state: permission }) } as unknown as Permissions
	};
	return {
		storage,
		navigator,
		allow: () => (permission = 'granted'),
		plug: (name: string) => {
			inputs.set(...portOf(name));
			access.onstatechange?.();
		},
		unplug: (name: string) => {
			inputs.delete(name);
			access.onstatechange?.();
		},
		/** `ago` is in milliseconds. */
		press: (name: string, pitch: number, ago = 0) =>
			inputs.get(name)?.onmidimessage?.({ data: [0x90, pitch, 100], timeStamp: performance.now() - ago }),
		letGo: (name: string, pitch: number) =>
			inputs.get(name)?.onmidimessage?.({ data: [0x80, pitch, 0], timeStamp: performance.now() }),
		async link() {
			const link = new Fm1Link();
			link.start({ navigator, storage });
			link.connect();
			await vi.advanceTimersByTimeAsync(0);
			return link;
		}
	};
}

describe('Link the FM-1', () => {
	it('waits for the button, unless the browser was allowed before', async () => {
		const browser = createBrowser('FM-1');
		const first = new Fm1Link();
		first.start(browser);
		await vi.advanceTimersByTimeAsync(0);
		expect([first.state, first.isLinked]).toEqual(['idle', false]);
		browser.allow();
		const second = new Fm1Link();
		second.start(browser);
		await vi.advanceTimersByTimeAsync(0);
		expect(second.isLinked).toBe(true);
	});

	it('says at once when the browser has no MIDI', () => {
		const link = new Fm1Link();
		link.start({ navigator: { permissions: {} as Permissions }, storage: createBrowser().storage });
		expect(link.state).toBe('unsupported');
	});

	it('follows the FM-1 as it is plugged in and removed', async () => {
		const browser = createBrowser('IAC Driver Bus 1');
		const link = await browser.link();
		expect([link.isLinked, link.unknownDevices]).toEqual([false, []]);
		browser.plug('Backline');
		expect([link.isLinked, link.keys.layout]).toEqual([true, 'backline']);
		browser.unplug('Backline');
		expect(link.isLinked).toBe(false);
	});

	it.each(['Felucca', 'SLOOP', 'Melodee', 'Optimist', 'LOOM-8'])('knows an FM-1 that calls itself %s', async (name) => {
		const link = await createBrowser('Launchkey Mini', name).link();
		expect(link.device).toBe(name);
	});

	it('passes on only the notes of the FM-1', async () => {
		const browser = createBrowser('Launchkey Mini', 'FM-1');
		const link = await browser.link();
		const heard = vi.fn();
		const stop = link.listen(heard);
		browser.press('Launchkey Mini', 60);
		expect(heard).not.toHaveBeenCalled();
		browser.press('FM-1', 62, 50);
		expect(heard).toHaveBeenCalledExactlyOnceWith(62, 0.05);
		stop();
		browser.press('FM-1', 64);
		expect(heard).toHaveBeenCalledOnce();
	});

	it('passes on each key pressed and let go, for a recording', async () => {
		const browser = createBrowser('Launchkey Mini', 'FM-1');
		const link = await browser.link();
		const heard = vi.fn();
		const stop = link.listenToNotes(heard);
		browser.press('Launchkey Mini', 60);
		browser.press('FM-1', 62);
		browser.letGo('FM-1', 62);
		expect(heard.mock.calls).toMatchObject([[{ type: 'on', midi: 62, velocity: 100 }], [{ type: 'off', midi: 62 }]]);
		stop();
		browser.press('FM-1', 64);
		link.openSetup();
		expect(heard).toHaveBeenCalledTimes(2);
	});

	it('takes a note that arrives twice as one press', async () => {
		const browser = createBrowser('FM-1');
		const link = await browser.link();
		const heard = vi.fn();
		link.listen(heard);
		browser.press('FM-1', 60);
		browser.press('FM-1', 60);
		expect(heard).toHaveBeenCalledOnce();
		await vi.advanceTimersByTimeAsync(50);
		browser.press('FM-1', 60);
		expect(heard).toHaveBeenCalledTimes(2);
	});

	it('expects a first note again after the FM-1 comes back', async () => {
		const browser = createBrowser('FM-1');
		const link = await browser.link();
		browser.press('FM-1', 60);
		browser.unplug('FM-1');
		browser.plug('FM-1');
		link.expectNotes();
		await vi.advanceTimersByTimeAsync(20_000);
		expect(link.isSilent).toBe(true);
	});

	it('says that the FM-1 is silent only when a note was expected and none came', async () => {
		const browser = createBrowser('FM-1');
		const link = await browser.link();
		await vi.advanceTimersByTimeAsync(20_000);
		expect(link.isSilent).toBe(false);
		link.expectNotes()();
		await vi.advanceTimersByTimeAsync(20_000);
		expect(link.isSilent).toBe(false);
		link.expectNotes();
		await vi.advanceTimersByTimeAsync(20_000);
		expect(link.isSilent).toBe(true);
		browser.press('FM-1', 60);
		expect(link.isSilent).toBe(false);
	});
});

describe('Set up keys', () => {
	it('learns the keys from three presses, and keeps them for that device', async () => {
		const browser = createBrowser('Launchkey Mini', 'Groovebox');
		const link = await browser.link();
		expect(link.unknownDevices).toEqual(['Launchkey Mini', 'Groovebox']);
		expect(link.canPickLayout).toBe(false);
		const heard = vi.fn();
		link.listen(heard);
		link.openSetup();
		browser.press('Groovebox', 48);
		expect(link.canPickLayout).toBe(true);
		browser.press('Launchkey Mini', 74);
		browser.press('Groovebox', 74);
		browser.press('Groovebox', 60);
		expect(link.setup.step).toBe('done');
		link.closeSetup();
		expect(heard).not.toHaveBeenCalled();
		expect(link.device).toBe('Groovebox');

		const later = await browser.link();
		expect(later.device).toBe('Groovebox');
		expect(later.keys).toEqual({ layout: 'heard', map: { lowestNote: 48, octaveStep: 12, octavePresses: 3 } });
	});

	it('keeps one map for each device, and links the last one that was set up', async () => {
		const browser = createBrowser('FM-1', 'Backline');
		const link = await browser.link();
		link.openSetup();
		for (const pitch of [41, 67, 41]) browser.press('FM-1', pitch);
		expect(link.keys.map).toMatchObject({ lowestNote: 41, octaveStep: 0 });
		link.openSetup();
		for (const pitch of [53, 79, 65]) browser.press('Backline', pitch);
		expect(link.keys.map).toEqual(BACKLINE_NOTE_MAP);
		browser.unplug('Backline');
		expect(link.keys.map.lowestNote).toBe(41);
	});

	it('takes a layout in place of the presses', async () => {
		const browser = createBrowser('Groovebox');
		const link = await browser.link();
		link.openSetup();
		link.pickLayout('stock');
		expect(link.setup.step).toBe('done');
		expect([link.isLinked, link.keys.map]).toEqual([true, STOCK_NOTE_MAP]);
	});

	it('starts again when the FM-1 is unplugged halfway', async () => {
		const browser = createBrowser('Groovebox', 'Launchkey Mini');
		const link = await browser.link();
		link.openSetup();
		browser.press('Groovebox', 53);
		browser.unplug('Groovebox');
		expect(link.setup).toEqual({ step: 1 });
	});

	it('works in a browser that blocks storage', async () => {
		vi.stubGlobal('localStorage', undefined);
		Object.defineProperty(globalThis, 'localStorage', {
			configurable: true,
			get: () => {
				throw new Error('blocked');
			}
		});
		const { navigator } = createBrowser('FM-1');
		const link = new Fm1Link();
		link.start({ navigator });
		link.connect();
		await vi.advanceTimersByTimeAsync(0);
		link.pickLayout('backline');
		expect(link.keys.layout).toBe('backline');
		vi.unstubAllGlobals();
	});

	it('works with full storage, and after damaged storage', async () => {
		const browser = createBrowser('FM-1');
		browser.storage.setItem(
			'fm1-keys',
			'[{"device":"FM-1","keys":{"layout":"heard","map":{"lowestNote":"x"}}},{"device":"Other"}]'
		);
		const link = await browser.link();
		expect(link.keys.layout).toBe('stock');
		browser.storage.setItem = () => {
			throw new Error('full');
		};
		link.pickLayout('backline');
		expect(link.keys.layout).toBe('backline');
	});
});
