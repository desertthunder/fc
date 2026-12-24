import { describe, expect, it, vi } from 'vitest';
import { createMidiInput, type MidiStatus, parseMidiMessage } from './midi';
import type { NoteEvent } from './note';

type FakePort = { name: string | null; state: string; onmidimessage: ((event: MIDIMessageEvent) => void) | null };

const fakeAccess = (...names: string[]) => {
	const ports = new Map<string, FakePort>(
		names.map((name) => [name, { name, state: 'connected', onmidimessage: null }])
	);
	const access = { inputs: ports, onstatechange: null as (() => void) | null };
	return {
		access: access as unknown as MIDIAccess,
		ports,
		plug(name: string) {
			ports.set(name, { name, state: 'connected', onmidimessage: null });
			access.onstatechange?.();
		},
		unplug(name: string) {
			ports.delete(name);
			access.onstatechange?.();
		},
		send(name: string, data: number[], timeStamp = 1234) {
			ports.get(name)?.onmidimessage?.({ data: Uint8Array.from(data), timeStamp } as unknown as MIDIMessageEvent);
		}
	};
};

const setup = (requestMIDIAccess?: () => Promise<MIDIAccess>) => {
	const notes: NoteEvent[] = [];
	const statuses: MidiStatus[] = [];
	const input = createMidiInput({
		onNote: (note) => notes.push(note),
		onStatus: (status) => statuses.push(status),
		navigator: { requestMIDIAccess },
		now: () => 999
	});
	return { input, notes, statuses };
};

describe('parseMidiMessage', () => {
	it('reads note on and note off', () => {
		expect(parseMidiMessage([0x90, 60, 100])).toEqual({ type: 'on', midi: 60, channel: 0, velocity: 100 });
		expect(parseMidiMessage([0x80, 60, 0])).toEqual({ type: 'off', midi: 60, channel: 0 });
	});

	it('treats note on with velocity 0 as note off', () => {
		expect(parseMidiMessage([0x90, 64, 0])).toEqual({ type: 'off', midi: 64, channel: 0 });
	});

	it('reads notes on any channel', () => {
		expect(parseMidiMessage([0x93, 72, 80])).toEqual({ type: 'on', midi: 72, channel: 3, velocity: 80 });
		expect(parseMidiMessage([0x8f, 72, 0])).toEqual({ type: 'off', midi: 72, channel: 15 });
	});

	it('ignores everything that is not a note', () => {
		expect(parseMidiMessage([0xb0, 64, 127])).toBeNull();
		expect(parseMidiMessage([0xe0, 0, 64])).toBeNull();
		expect(parseMidiMessage([0xf8])).toBeNull();
		expect(parseMidiMessage(null)).toBeNull();
	});
});

describe('createMidiInput', () => {
	it('starts idle', () => {
		expect(setup().input.status).toEqual({ state: 'idle', devices: [] });
	});

	it('reports unsupported when the browser has no Web MIDI', async () => {
		const { input, statuses } = setup(undefined);
		expect(await input.connect()).toEqual({ state: 'unsupported', devices: [] });
		expect(statuses).toEqual([{ state: 'unsupported', devices: [] }]);
	});

	it('reports blocked when the browser refuses', async () => {
		const { input, statuses } = setup(() => Promise.reject(new Error('denied')));
		expect((await input.connect()).state).toBe('blocked');
		expect(statuses.map((status) => status.state)).toEqual(['looking', 'blocked']);
	});

	it('reports empty when MIDI works but nothing is plugged in', async () => {
		const { input } = setup(() => Promise.resolve(fakeAccess().access));
		expect(await input.connect()).toEqual({ state: 'empty', devices: [] });
	});

	it('lists the connected keyboards, looking first', async () => {
		const fake = fakeAccess('Launchkey 49', 'Rocksmith');
		const { input, statuses } = setup(() => Promise.resolve(fake.access));
		expect(await input.connect()).toEqual({ state: 'connected', devices: ['Launchkey 49', 'Rocksmith'] });
		expect(statuses.map((status) => status.state)).toEqual(['looking', 'connected']);
		expect(input.status.state).toBe('connected');
	});

	it('passes notes on with the time the keyboard reported', async () => {
		const fake = fakeAccess('Launchkey 49');
		const { input, notes } = setup(() => Promise.resolve(fake.access));
		await input.connect();
		fake.send('Launchkey 49', [0x90, 60, 90], 5000);
		fake.send('Launchkey 49', [0x80, 60, 0], 5200);
		fake.send('Launchkey 49', [0xb0, 1, 64], 5300);
		expect(notes).toEqual([
			{ type: 'on', midi: 60, channel: 0, velocity: 90, time: 5000, source: 'midi', device: 'Launchkey 49' },
			{ type: 'off', midi: 60, channel: 0, time: 5200, source: 'midi', device: 'Launchkey 49' }
		]);
	});

	it('uses its own clock when a message has no timestamp', async () => {
		const fake = fakeAccess('Launchkey 49');
		const { input, notes } = setup(() => Promise.resolve(fake.access));
		await input.connect();
		fake.send('Launchkey 49', [0x90, 60, 90], 0);
		expect(notes[0].time).toBe(999);
	});

	it('follows keyboards being plugged in and removed', async () => {
		const fake = fakeAccess();
		const { input, notes, statuses } = setup(() => Promise.resolve(fake.access));
		await input.connect();
		fake.plug('Launchkey 49');
		expect(input.status).toEqual({ state: 'connected', devices: ['Launchkey 49'] });
		fake.send('Launchkey 49', [0x90, 62, 70]);
		expect(notes).toHaveLength(1);
		fake.unplug('Launchkey 49');
		expect(input.status).toEqual({ state: 'empty', devices: [] });
		expect(statuses.map((status) => status.state)).toEqual(['looking', 'empty', 'connected', 'empty']);
	});

	it('does not double notes after a rescan', async () => {
		const fake = fakeAccess('Launchkey 49');
		const { input, notes } = setup(() => Promise.resolve(fake.access));
		await input.connect();
		await input.connect();
		fake.plug('Other');
		fake.send('Launchkey 49', [0x90, 60, 90]);
		expect(notes).toHaveLength(1);
	});

	it('names a keyboard that has no name', async () => {
		const fake = fakeAccess('x');
		fake.ports.get('x')!.name = null;
		const { input } = setup(() => Promise.resolve(fake.access));
		expect((await input.connect()).devices).toEqual(['MIDI keyboard']);
	});

	it('stops listening when disposed', async () => {
		const fake = fakeAccess('Launchkey 49');
		const { input, notes } = setup(() => Promise.resolve(fake.access));
		await input.connect();
		input.dispose();
		fake.send('Launchkey 49', [0x90, 60, 90]);
		fake.plug('Other');
		expect(notes).toHaveLength(0);
		expect(input.status.devices).toEqual(['Launchkey 49']);
	});

	it('does not attach if it was disposed while the browser was still answering', async () => {
		const fake = fakeAccess('Launchkey 49');
		const onNote = vi.fn();
		const input = createMidiInput({ onNote, navigator: { requestMIDIAccess: () => Promise.resolve(fake.access) } });
		const pending = input.connect();
		input.dispose();
		await pending;
		fake.send('Launchkey 49', [0x90, 60, 90]);
		expect(onNote).not.toHaveBeenCalled();
	});
});
