import { type KeyboardInputOptions, listenToKeyboard } from './keyboard';
import { createMidiInput, type MidiInputOptions, type MidiStatus } from './midi';
import type { NoteEvent, NoteListener } from './note';

export type NoteInputOptions = {
	/** Every note from every source arrives here. */
	onNote: NoteListener;
	onStatus?: MidiInputOptions['onStatus'];
	/** Passed on to the MIDI and keyboard listeners. Mostly for tests. */
	navigator?: MidiInputOptions['navigator'];
	target?: KeyboardInputOptions['target'];
	/** MIDI note of the A key on the computer keyboard. Defaults to middle C. */
	base?: number;
	/**
	 * Whether the space bar reports a tap. Defaults to true. Turn it off on a page with buttons, where the space bar
	 * should press the button that has focus.
	 */
	tap?: boolean;
};

export type NoteInput = {
	/** MIDI status for the screen. */
	readonly status: MidiStatus;
	/** Ask for MIDI. Call it from a button, since the browser may show a permission prompt. */
	connectMidi(): Promise<MidiStatus>;
	/** Report a note from an on-screen key, so it goes through the same listener as the others. */
	press(midi: number, time?: number): void;
	release(midi: number, time?: number): void;
	/** Stop listening to everything. */
	dispose(): void;
};

/**
 * One place for notes to arrive from: MIDI keyboards, the computer keyboard and on-screen keys.
 *
 * The computer keyboard works straight away. MIDI starts when `connectMidi` is called.
 */
export const createNoteInput = (options: NoteInputOptions): NoteInput => {
	const { onNote } = options;
	const midi = createMidiInput({ onNote, onStatus: options.onStatus, navigator: options.navigator });
	const stopKeyboard = listenToKeyboard({ onNote, target: options.target, base: options.base, tap: options.tap });
	const pointer = (type: NoteEvent['type'], note: number, time = performance.now()) =>
		onNote({ type, midi: note, time, source: 'pointer' });

	return {
		get status() {
			return midi.status;
		},
		connectMidi: () => midi.connect(),
		press: (note, time) => pointer('on', note, time),
		release: (note, time) => pointer('off', note, time),
		dispose() {
			midi.dispose();
			stopKeyboard();
		}
	};
};
