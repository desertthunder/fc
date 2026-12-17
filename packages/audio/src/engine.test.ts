import { describe, expect, it, vi } from 'vitest';
import { createAudioEngine } from './engine';
import { createFakeContext } from './fake-context';

const setup = () => {
	const fake = createFakeContext();
	const listeners: (() => void)[] = [];
	const tab = {
		visibilityState: 'visible' as DocumentVisibilityState,
		addEventListener: (_: string, listener: () => void) => listeners.push(listener),
		removeEventListener: (_: string, listener: () => void) => listeners.splice(listeners.indexOf(listener), 1)
	};
	const createContext = vi.fn(() => fake.context as unknown as AudioContext);
	const engine = createAudioEngine({ createContext, document: tab as unknown as Document });
	return { fake, tab, listeners, createContext, engine };
};

describe('unlocking', () => {
	it('makes nothing and plays nothing until it is unlocked', () => {
		const { engine, createContext, fake } = setup();
		engine.tone(60);
		engine.click();
		engine.hit();
		expect(createContext).not.toHaveBeenCalled();
		expect(fake.of('oscillator')).toHaveLength(0);
		expect(engine.ready).toBe(false);
		expect(engine.now()).toBe(0);
	});

	it('makes one context on the first unlock and resumes it', () => {
		const { engine, createContext, fake } = setup();
		expect(engine.unlock()).toBe(true);
		expect(engine.unlock()).toBe(true);
		expect(createContext).toHaveBeenCalledTimes(1);
		expect(fake.context.resumed).toBe(1);
		expect(engine.ready).toBe(true);
	});

	it('reports false when the browser has no Web Audio', () => {
		const engine = createAudioEngine({ createContext: () => null as unknown as AudioContext });
		expect(engine.unlock()).toBe(false);
		expect(engine.ready).toBe(false);
	});
});

describe('tab visibility', () => {
	it('resumes when the tab is shown again after the browser suspended it', () => {
		const { engine, fake, tab, listeners } = setup();
		engine.unlock();
		fake.context.state = 'suspended';
		tab.visibilityState = 'hidden';
		listeners.forEach((listener) => listener());
		expect(fake.context.resumed).toBe(1);
		tab.visibilityState = 'visible';
		listeners.forEach((listener) => listener());
		expect(fake.context.resumed).toBe(2);
		expect(engine.ready).toBe(true);
	});

	it('resumes from the interrupted state Safari uses', () => {
		const { engine, fake, listeners } = setup();
		engine.unlock();
		fake.context.state = 'interrupted';
		listeners.forEach((listener) => listener());
		expect(fake.context.resumed).toBe(2);
	});

	it('stops watching the tab and closes the context when disposed', () => {
		const { engine, fake, listeners } = setup();
		engine.unlock();
		engine.dispose();
		expect(listeners).toHaveLength(0);
		expect(fake.context.closed).toBe(1);
		expect(engine.context).toBeNull();
	});
});

describe('sounds', () => {
	it('plays a tone at the note frequency with a fast attack and a fade', () => {
		const { engine, fake } = setup();
		engine.unlock();
		engine.tone(69, { time: 2, duration: 0.5, gain: 0.3 });
		const [oscillator] = fake.of('oscillator');
		expect(oscillator.frequency.value).toBe(440);
		expect(oscillator.type).toBe('triangle');
		expect(oscillator.calls).toEqual([
			['start', 2],
			['stop', 2.55]
		]);
		const envelope = oscillator.connections[0];
		expect(envelope.calls).toEqual([
			['setValueAtTime', 0.0001, 2],
			['exponentialRamp', 0.3, 2.008],
			['exponentialRamp', 0.0001, 2.5]
		]);
	});

	it('starts now when no time is given and never plays shorter than 0.18 seconds', () => {
		const { engine, fake } = setup();
		engine.unlock();
		fake.context.currentTime = 7;
		engine.tone(60, { duration: 0.05 });
		expect(fake.of('oscillator')[0].calls).toEqual([
			['start', 7],
			['stop', 7 + 0.18 + 0.05]
		]);
	});

	it('uses a sine for bass and a filtered saw for plucks', () => {
		const { engine, fake } = setup();
		engine.unlock();
		engine.tone(36, { voice: 'bass' });
		engine.tone(52, { voice: 'pluck' });
		const [bass, pluck] = fake.of('oscillator');
		expect(bass.type).toBe('sine');
		expect(pluck.type).toBe('sawtooth');
		expect(pluck.connections[0].kind).toBe('filter');
	});

	it('plays a higher, louder click on the first beat of a bar', () => {
		const { engine, fake } = setup();
		engine.unlock();
		engine.click({ time: 1, strong: true });
		engine.click({ time: 2 });
		const [strong, weak] = fake.of('oscillator');
		expect([strong.frequency.value, weak.frequency.value]).toEqual([1568, 1046]);
		expect(strong.connections[0].calls[0]).toEqual(['setValueAtTime', 0.16, 1]);
		expect(weak.connections[0].calls[0]).toEqual(['setValueAtTime', 0.09, 2]);
		expect(weak.calls).toEqual([
			['start', 2],
			['stop', 2.05]
		]);
	});

	it('plays an accented click between the strong click and a beat', () => {
		const { engine, fake } = setup();
		engine.unlock();
		engine.click({ time: 1, accent: true });
		const [accent] = fake.of('oscillator');
		expect(accent.frequency.value).toBe(1318);
		expect(accent.connections[0].calls[0]).toEqual(['setValueAtTime', 0.12, 1]);
	});

	it('plays a hit from the shared noise burst', () => {
		const { engine, fake } = setup();
		engine.unlock();
		engine.hit({ time: 3 });
		const [source] = fake.of('source');
		expect(source.buffer).toBeDefined();
		expect(source.calls).toEqual([['start', 3]]);
		expect(source.connections[0].kind).toBe('filter');
	});
});

describe('bus', () => {
	it('routes sounds through its own gain so they can be silenced together', () => {
		vi.useFakeTimers();
		const { engine, fake } = setup();
		engine.unlock();
		const bus = engine.bus();
		engine.click({ time: 1, bus });
		const envelope = fake.of('oscillator')[0].connections[0];
		expect(envelope.connections[0]).toBe(bus.node);
		fake.context.currentTime = 4;
		bus.stop();
		expect((bus.node as unknown as { calls: unknown[] }).calls).toEqual([['setTarget', 0, 4, 0.02]]);
		vi.advanceTimersByTime(300);
		expect((bus.node as unknown as { calls: unknown[] }).calls).toContainEqual(['disconnect']);
		vi.useRealTimers();
	});

	it('cannot be made before unlocking', () => {
		expect(() => setup().engine.bus()).toThrow();
	});
});

describe('samples', () => {
	const file = (bytes: number) => ({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(bytes)) });
	const sampled = (files: Record<string, { ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>) => {
		const fake = createFakeContext();
		const fetch = vi.fn((url: string) =>
			url in files ? Promise.resolve(files[url]) : Promise.reject(new Error('offline'))
		);
		const engine = createAudioEngine({ createContext: () => fake.context as unknown as AudioContext, fetch });
		return { engine, fake, fetch };
	};
	const piano = [
		{ midi: 60, url: 'C4.mp3' },
		{ midi: 63, url: 'Ds4.mp3' }
	];

	it('plays a recorded note for the keys voice, pitched to the note asked for', async () => {
		const { engine, fake } = sampled({ 'C4.mp3': file(10), 'Ds4.mp3': file(20) });
		engine.unlock();
		await engine.loadSamples(piano);
		engine.tone(61, { time: 2, duration: 1 });

		expect(fake.of('oscillator')).toHaveLength(0);
		const [source] = fake.of('source');
		expect(source.buffer).toEqual({ decoded: 10 });
		expect(source.playbackRate.value).toBeCloseTo(2 ** (1 / 12));
		expect(source.calls).toContainEqual(['start', 2]);
	});

	it('waits for unlock before decoding, then settles', async () => {
		const { engine } = sampled({ 'C4.mp3': file(10), 'Ds4.mp3': file(20) });
		let settled = false;
		const loading = engine.loadSamples(piano).then(() => (settled = true));
		await new Promise((done) => setTimeout(done, 0));
		expect(settled).toBe(false);
		expect(engine.hasSample(60)).toBe(false);

		engine.unlock();
		await loading;
		expect(engine.hasSample(60)).toBe(true);
		expect(engine.hasSample(64)).toBe(true);
		expect(engine.hasSample(72)).toBe(false);
	});

	it('keeps the synth for notes with no recording, and for other voices', async () => {
		const { engine, fake } = sampled({ 'C4.mp3': file(10) });
		engine.unlock();
		await engine.loadSamples(piano);
		engine.tone(84);
		engine.tone(60, { voice: 'bass' });
		expect(fake.of('oscillator')).toHaveLength(2);
		expect(fake.of('source')).toHaveLength(0);
	});

	it('skips files that are missing or will not decode', async () => {
		const { engine } = sampled({
			'C4.mp3': { ok: false, arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) },
			'Ds4.mp3': file(0)
		});
		engine.unlock();
		await engine.loadSamples([...piano, { midi: 66, url: 'gone.mp3' }]);
		expect([60, 63, 66].map((midi) => engine.hasSample(midi))).toEqual([false, false, false]);
	});

	it('fetches each file once', async () => {
		const { engine, fetch } = sampled({ 'C4.mp3': file(10), 'Ds4.mp3': file(20) });
		engine.unlock();
		await engine.loadSamples(piano);
		await engine.loadSamples(piano);
		expect(fetch).toHaveBeenCalledTimes(2);
	});

	it('plays a named sound from its attack, at its own level', async () => {
		const { engine, fake } = sampled({ 'kick.mp3': file(30) });
		engine.unlock();
		expect(engine.sound('kick')).toBe(false);
		await engine.loadSounds([{ name: 'kick', url: 'kick.mp3', offset: 0.07, gain: 0.5 }]);

		expect(engine.sound('kick', { time: 3 })).toBe(true);
		const [source] = fake.of('source');
		expect(source.buffer).toEqual({ decoded: 30 });
		expect(source.calls).toContainEqual(['start', 3, 0.07]);
		expect(source.connections[0].gain.value).toBe(0.5);
		expect(engine.sound('snare')).toBe(false);
		// A named sound is not a piano note.
		expect(engine.hasSample(60)).toBe(false);
	});
});
