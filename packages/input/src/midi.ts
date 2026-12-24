import type { NoteEvent, NoteListener } from './note';

/**
 * What the screen should say about MIDI.
 *
 * - `idle`: nothing asked for yet
 * - `looking`: waiting for the browser, which may be showing a permission prompt
 * - `connected`: at least one keyboard is plugged in
 * - `empty`: MIDI works but no keyboard is plugged in
 * - `blocked`: the person or the page's permissions refused MIDI
 * - `unsupported`: this browser has no Web MIDI, as in Safari
 */
export type MidiState = 'idle' | 'looking' | 'connected' | 'empty' | 'blocked' | 'unsupported';

export type MidiStatus = {
	state: MidiState;
	/** Names of the connected keyboards. */
	devices: string[];
};

/** The parts of `navigator` this needs. */
type MidiNavigator = { requestMIDIAccess?: () => Promise<MIDIAccess> };

export type MidiInputOptions = {
	onNote: NoteListener;
	/** Called every time the status changes, including when a keyboard is plugged in or removed. */
	onStatus?: (status: MidiStatus) => void;
	/** Defaults to the global `navigator`. */
	navigator?: MidiNavigator;
	/** Clock used when a message has no timestamp. Defaults to `performance.now`. */
	now?: () => number;
};

/** What a device with no name is called. */
const NO_NAME = 'MIDI keyboard';

export type MidiInput = {
	/** The latest status. */
	readonly status: MidiStatus;
	/** Ask the browser for MIDI and start listening. Safe to call again to rescan. Never rejects. */
	connect(): Promise<MidiStatus>;
	/** Stop listening to every keyboard. */
	dispose(): void;
};

const NOTE_OFF = 0x80;
const NOTE_ON = 0x90;

/**
 * Read a raw MIDI message. Returns `null` for anything that is not a note.
 *
 * Many keyboards send "note on" with velocity 0 instead of "note off", so that counts as off.
 *
 * @example parseMidiMessage([0x90, 60, 100]) // { type: 'on', midi: 60, velocity: 100 }
 */
export const parseMidiMessage = (
	data: ArrayLike<number> | null
): Pick<NoteEvent, 'type' | 'midi' | 'velocity'> | null => {
	if (!data || data.length < 2) return null;
	// The low four bits are the channel, which is ignored: notes on any channel count.
	const command = data[0] & 0xf0;
	const velocity = data[2] ?? 0;
	if (command === NOTE_ON && velocity > 0) return { type: 'on', midi: data[1], velocity };
	if (command === NOTE_ON || command === NOTE_OFF) return { type: 'off', midi: data[1] };
	return null;
};

/** Listen to every connected MIDI keyboard, and keep up as keyboards are plugged in and removed. */
export const createMidiInput = (options: MidiInputOptions): MidiInput => {
	const nav = options.navigator ?? (typeof navigator === 'undefined' ? {} : navigator);
	const now = options.now ?? (() => performance.now());
	let status: MidiStatus = { state: 'idle', devices: [] };
	let access: MIDIAccess | null = null;
	let disposed = false;

	const setStatus = (state: MidiState, devices: string[] = []) => {
		status = { state, devices };
		options.onStatus?.(status);
		return status;
	};

	const onMessage = (event: MIDIMessageEvent, device: string) => {
		const note = parseMidiMessage(event.data);
		if (note) options.onNote({ ...note, time: event.timeStamp || now(), source: 'midi', device });
	};

	/** Attach to every input there is now. Runs again whenever a device is plugged in or removed. */
	const hook = () => {
		if (!access || disposed) return;
		const devices: string[] = [];
		access.inputs.forEach((input) => {
			if (input.state === 'disconnected') return;
			const device = input.name || NO_NAME;
			devices.push(device);
			// Assigning the handler, rather than adding a listener, keeps one handler per input however often this runs.
			input.onmidimessage = (event) => onMessage(event, device);
		});
		setStatus(devices.length ? 'connected' : 'empty', devices);
	};

	return {
		get status() {
			return status;
		},
		async connect() {
			if (!nav.requestMIDIAccess) return setStatus('unsupported');
			setStatus('looking');
			try {
				access = await nav.requestMIDIAccess();
			} catch {
				return setStatus('blocked');
			}
			if (disposed) return status;
			access.onstatechange = hook;
			hook();
			return status;
		},
		dispose() {
			disposed = true;
			if (!access) return;
			access.onstatechange = null;
			access.inputs.forEach((input) => (input.onmidimessage = null));
			access = null;
		}
	};
};
