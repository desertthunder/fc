import type { NoteListener } from './note';

/**
 * Computer keys that play an octave and a third, as semitones above the base note. The home row is the white keys and
 * the row above it is the black keys, laid out like a piano: A is C, W is C sharp, S is D, and so on up to K for the
 * next C, then on to semicolon for the E above it.
 */
export const KEY_SEMITONES: Readonly<Record<string, number>> = {
	a: 0,
	w: 1,
	s: 2,
	e: 3,
	d: 4,
	f: 5,
	t: 6,
	g: 7,
	y: 8,
	h: 9,
	u: 10,
	j: 11,
	k: 12,
	o: 13,
	l: 14,
	p: 15,
	';': 16
};

/** The key that counts as a hit in rhythm drills. */
const TAP_KEY = ' ';
const FORM_FIELDS = new Set(['INPUT', 'SELECT', 'TEXTAREA']);

export type KeyboardInputOptions = {
	onNote: NoteListener;
	/** Where to listen. Defaults to `window`. */
	target?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;
	/** MIDI note of the A key. Defaults to middle C, 60. */
	base?: number;
	/** Whether the space bar reports a tap. Defaults to true. */
	tap?: boolean;
};

/**
 * MIDI note for a computer key, or `null` if the key plays nothing.
 *
 * @example keyToMidi('W') // 61
 */
export const keyToMidi = (key: string, base = 60): number | null => {
	const semitones = KEY_SEMITONES[key.toLowerCase()];
	return semitones === undefined ? null : base + semitones;
};

/**
 * Play notes from the computer keyboard. Returns a function that stops listening.
 *
 * Keys are ignored while typing in a form field, while a modifier is held (so shortcuts still work), and when
 * the key repeats from being held down.
 */
export const listenToKeyboard = (options: KeyboardInputOptions): (() => void) => {
	const { onNote, base = 60, tap = true } = options;
	const target = options.target ?? window;
	const held = new Set<number>();

	const typing = (event: KeyboardEvent) => {
		const element = event.target as { tagName?: string; isContentEditable?: boolean } | null;
		return Boolean(element && (FORM_FIELDS.has(element.tagName ?? '') || element.isContentEditable));
	};

	const down = (event: Event) => {
		const key = event as KeyboardEvent;
		if (key.repeat || key.metaKey || key.ctrlKey || key.altKey || typing(key)) return;
		const time = key.timeStamp || performance.now();
		if (tap && key.key === TAP_KEY) {
			// Stop the page scrolling.
			key.preventDefault();
			onNote({ type: 'on', midi: base, time, source: 'keyboard', tap: true });
			return;
		}
		const midi = keyToMidi(key.key, base);
		if (midi === null) return;
		held.add(midi);
		onNote({ type: 'on', midi, time, source: 'keyboard' });
	};

	const up = (event: Event) => {
		const key = event as KeyboardEvent;
		const midi = keyToMidi(key.key, base);
		// Only release notes this listener started, so a key pressed with a modifier does not send a stray "off".
		if (midi === null || !held.delete(midi)) return;
		onNote({ type: 'off', midi, time: key.timeStamp || performance.now(), source: 'keyboard' });
	};

	target.addEventListener('keydown', down);
	target.addEventListener('keyup', up);
	return () => {
		target.removeEventListener('keydown', down);
		target.removeEventListener('keyup', up);
	};
};
