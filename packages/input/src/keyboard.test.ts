import { describe, expect, it, vi } from 'vitest';
import { createNoteInput } from './input';
import { keyToMidi, listenToKeyboard } from './keyboard';
import type { NoteEvent } from './note';

/** A stand-in for `window` that keys can be fired at. */
const fakeTarget = () => {
	const listeners = new Map<string, Set<(event: Event) => void>>();
	return {
		addEventListener: (type: string, listener: (event: Event) => void) =>
			listeners.set(type, (listeners.get(type) ?? new Set()).add(listener)),
		removeEventListener: (type: string, listener: (event: Event) => void) => listeners.get(type)?.delete(listener),
		fire(type: 'keydown' | 'keyup', key: string, extra: Record<string, unknown> = {}) {
			const event = { key, timeStamp: 100, preventDefault: vi.fn(), target: { tagName: 'BODY' }, ...extra };
			listeners.get(type)?.forEach((listener) => listener(event as unknown as Event));
			return event;
		}
	};
};

const setup = (options: { base?: number; tap?: boolean } = {}) => {
	const target = fakeTarget();
	const notes: NoteEvent[] = [];
	const stop = listenToKeyboard({ onNote: (note) => notes.push(note), target, ...options });
	return { target, notes, stop };
};

describe('keyToMidi', () => {
	it('lays the keys out like a piano from middle C, up to the E an octave and a third above', () => {
		expect([...'awsedftgyhujk'].map((key) => keyToMidi(key))).toEqual([
			60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72
		]);
		expect([...'olp;'].map((key) => keyToMidi(key))).toEqual([73, 74, 75, 76]);
	});

	it('ignores case and other keys', () => {
		expect(keyToMidi('A')).toBe(60);
		expect(keyToMidi('q')).toBeNull();
		expect(keyToMidi('Enter')).toBeNull();
	});

	it('can start from another note', () => {
		expect(keyToMidi('a', 48)).toBe(48);
	});
});

describe('listenToKeyboard', () => {
	it('sends note on and off with the event time', () => {
		const { target, notes } = setup();
		target.fire('keydown', 'd', { timeStamp: 250 });
		target.fire('keyup', 'd', { timeStamp: 400 });
		expect(notes).toEqual([
			{ type: 'on', midi: 64, time: 250, source: 'keyboard' },
			{ type: 'off', midi: 64, time: 400, source: 'keyboard' }
		]);
	});

	it('ignores a key repeating while held', () => {
		const { target, notes } = setup();
		target.fire('keydown', 'a');
		target.fire('keydown', 'a', { repeat: true });
		expect(notes).toHaveLength(1);
	});

	it('leaves shortcuts alone', () => {
		const { target, notes } = setup();
		target.fire('keydown', 's', { metaKey: true });
		target.fire('keydown', 'a', { ctrlKey: true });
		target.fire('keydown', 'd', { altKey: true });
		target.fire('keyup', 's');
		expect(notes).toEqual([]);
	});

	it('stays quiet while typing in a field', () => {
		const { target, notes } = setup();
		target.fire('keydown', 'a', { target: { tagName: 'INPUT' } });
		target.fire('keydown', 'a', { target: { tagName: 'TEXTAREA' } });
		target.fire('keydown', 'a', { target: { tagName: 'DIV', isContentEditable: true } });
		target.fire('keydown', ' ', { target: { tagName: 'INPUT' } });
		expect(notes).toEqual([]);
	});

	it('reports the space bar as a tap and stops the page scrolling', () => {
		const { target, notes } = setup();
		const event = target.fire('keydown', ' ', { timeStamp: 300 });
		expect(notes).toEqual([{ type: 'on', midi: 60, time: 300, source: 'keyboard', tap: true }]);
		expect(event.preventDefault).toHaveBeenCalled();
	});

	it('can leave the space bar alone', () => {
		const { target, notes } = setup({ tap: false });
		const event = target.fire('keydown', ' ');
		expect(notes).toEqual([]);
		expect(event.preventDefault).not.toHaveBeenCalled();
	});

	it('follows the base note', () => {
		const { target, notes } = setup({ base: 48 });
		target.fire('keydown', 'k');
		expect(notes[0].midi).toBe(60);
	});

	it('stops listening', () => {
		const { target, notes, stop } = setup();
		stop();
		target.fire('keydown', 'a');
		expect(notes).toEqual([]);
	});
});

describe('createNoteInput', () => {
	it('delivers MIDI, computer keyboard and on-screen notes to one listener', async () => {
		const target = fakeTarget();
		const port = {
			name: 'Launchkey 49',
			state: 'connected',
			onmidimessage: null as ((event: MIDIMessageEvent) => void) | null
		};
		const access = { inputs: new Map([['a', port]]), onstatechange: null } as unknown as MIDIAccess;
		const notes: NoteEvent[] = [];
		const onStatus = vi.fn();
		const input = createNoteInput({
			onNote: (note) => notes.push(note),
			onStatus,
			target,
			navigator: { requestMIDIAccess: () => Promise.resolve(access) }
		});

		target.fire('keydown', 'a');
		expect(input.status.state).toBe('idle');
		expect((await input.connectMidi()).state).toBe('connected');
		port.onmidimessage?.({ data: Uint8Array.from([0x90, 67, 80]), timeStamp: 200 } as unknown as MIDIMessageEvent);
		input.press(72, 300);
		input.release(72, 350);

		expect(notes.map((note) => [note.source, note.type, note.midi, note.time])).toEqual([
			['keyboard', 'on', 60, 100],
			['midi', 'on', 67, 200],
			['pointer', 'on', 72, 300],
			['pointer', 'off', 72, 350]
		]);
		expect(onStatus).toHaveBeenLastCalledWith({ state: 'connected', devices: ['Launchkey 49'] });

		input.dispose();
		target.fire('keydown', 's');
		port.onmidimessage?.({ data: Uint8Array.from([0x90, 67, 80]), timeStamp: 400 } as unknown as MIDIMessageEvent);
		expect(notes).toHaveLength(4);
	});
});
