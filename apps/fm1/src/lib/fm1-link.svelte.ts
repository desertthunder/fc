import { createMidiInput, type MidiInput, type MidiInputOptions, type MidiStatus, type NoteEvent } from '@fc/input';
import { type DeviceKeys, keysOfLayout, type LayoutName, loadKeys, type SavedKeys, saveKeys } from './key-layouts';
import { hearKey, type KeySetup, NEW_SETUP } from './key-setup';

/** How long to wait for the first note, in milliseconds, before saying that none comes. */
const SILENT_AFTER = 8000;

/** The same note twice within this time, in milliseconds, is one press. */
const COPY_WITHIN = 10;

/** Names FM-1 firmware uses over USB. Set up keys makes any other name known. */
const FM1_NAME = /fm-?1|backline|felucca|sloop|melodee|optimist|loom-?8/i;
/** Ports a computer makes itself, with nothing plugged in. */
const VIRTUAL_PORT = /^(iac driver|midi through)/i;

const NO_STATUS: MidiStatus = { state: 'idle', devices: [] };

export type Fm1LinkOptions = {
	/** Defaults to the browser's. */
	navigator?: MidiInputOptions['navigator'] & Pick<Navigator, 'permissions'>;
	storage?: Pick<Storage, 'getItem' | 'setItem'>;
};

type PressListener = (pitch: number, secondsAgo: number) => void;
export type NoteListener = (note: NoteEvent) => void;

/** The link to the FM-1 over Web MIDI: which device it is, the notes its keys send, and what is played. */
export class Fm1Link {
	#status = $state.raw(NO_STATUS);
	#keys = $state.raw<SavedKeys>([]);
	#setup = $state.raw<KeySetup>(NEW_SETUP);
	#isSettingUp = $state(false);
	#hasHeard = $state(false);
	#isSilent = $state(false);
	#input: MidiInput | undefined;
	#storage: Fm1LinkOptions['storage'];
	/** The last note, to leave out its copy when the FM-1 shows up as two ports with one name. */
	#last: NoteEvent | undefined;
	#listeners: readonly PressListener[] = [];
	#noteListeners: readonly NoteListener[] = [];

	/** The devices that are plugged in. */
	readonly #devices = $derived(
		this.#status.devices.filter((name, index, names) => !VIRTUAL_PORT.test(name) && names.indexOf(name) === index)
	);
	/** The name of the FM-1, or `undefined` when no device is known to be one. */
	readonly device = $derived(
		this.#keys.findLast(({ device }) => this.#devices.includes(device))?.device ??
			this.#devices.find((name) => FM1_NAME.test(name))
	);
	/** The device a layout is picked for. `undefined` when it could be one of several. */
	readonly #layoutDevice = $derived(
		this.#setup.device ?? this.device ?? (this.#devices.length === 1 ? this.#devices[0] : undefined)
	);
	/** The keys of the FM-1. */
	readonly keys = $derived.by((): DeviceKeys => {
		const saved = this.#keys.find(({ device }) => device === this.device)?.keys;
		return saved ?? keysOfLayout(/backline/i.test(this.device ?? '') ? 'backline' : 'stock');
	});

	get state(): MidiStatus['state'] {
		return this.#status.state;
	}

	get isLinked(): boolean {
		return this.device !== undefined;
	}

	/** Devices that are plugged in while none is known to be the FM-1. */
	get unknownDevices(): readonly string[] {
		return this.isLinked ? [] : this.#devices;
	}

	/** Whether the keys were pressed or a layout was picked for this device. */
	get hasSavedKeys(): boolean {
		return this.#keys.some(({ device }) => device === this.device);
	}

	/** Whether no note came for a while when one was expected. */
	get isSilent(): boolean {
		return this.#isSilent && !this.#hasHeard;
	}

	get isSettingUp(): boolean {
		return this.#isSettingUp;
	}

	/** How far Set up keys is, or was when it closed. */
	get setup(): KeySetup {
		return this.#setup;
	}

	get canPickLayout(): boolean {
		return this.#layoutDevice !== undefined;
	}

	/** Starts to look for the FM-1 when the browser will not ask the visitor first. Returns how to stop. */
	start(options: Fm1LinkOptions = {}): () => void {
		const nav = options.navigator ?? navigator;
		try {
			// Reading `localStorage` throws where the browser blocks it.
			this.#storage = options.storage ?? localStorage;
			this.#keys = loadKeys(this.#storage);
		} catch {
			this.#storage = undefined;
		}
		const input = createMidiInput({
			navigator: nav,
			onNote: (note) => this.#hear(note),
			onStatus: (status) => this.#follow(status)
		});
		this.#input = input;
		if (!nav.requestMIDIAccess) void input.connect();
		else void this.#connectIfAllowed(nav, input);
		return () => {
			input.dispose();
			this.#input = undefined;
			this.#status = NO_STATUS;
		};
	}

	/** Asks the browser for MIDI. Call it from a press, since the browser may ask the visitor. */
	connect(): void {
		void this.#input?.connect();
	}

	/** Calls `listener` for each key pressed on the FM-1, but not during Set up keys. Returns how to stop. */
	listen(listener: PressListener): () => void {
		this.#listeners = [...this.#listeners, listener];
		return () => {
			this.#listeners = this.#listeners.filter((each) => each !== listener);
		};
	}

	/**
	 * Calls `listener` for each key pressed or let go on the FM-1, but not during Set up keys. A note comes twice when the
	 * FM-1 shows up as two ports with one name. Returns how to stop.
	 */
	listenToNotes(listener: NoteListener): () => void {
		this.#noteListeners = [...this.#noteListeners, listener];
		return () => {
			this.#noteListeners = this.#noteListeners.filter((each) => each !== listener);
		};
	}

	/** Says that the player should be pressing keys now. If no note comes, `isSilent` turns on. Returns how to stop. */
	expectNotes(): () => void {
		const timer = setTimeout(() => (this.#isSilent = true), SILENT_AFTER);
		return () => clearTimeout(timer);
	}

	openSetup(): void {
		this.#setup = NEW_SETUP;
		this.#isSettingUp = true;
		this.#isSilent = false;
	}

	closeSetup(): void {
		this.#isSettingUp = false;
	}

	pickLayout(name: LayoutName): void {
		const device = this.#layoutDevice;
		if (device === undefined) return;
		this.#save(device, keysOfLayout(name));
		this.#setup = { step: 'done', device };
	}

	async #connectIfAllowed(nav: Pick<Navigator, 'permissions'>, input: MidiInput): Promise<void> {
		try {
			const { state } = await nav.permissions.query({ name: 'midi' });
			// The visitor may have pressed Link the FM-1 in the meantime.
			if (state === 'granted' && input.status.state === 'idle') await input.connect();
		} catch {
			// A browser that cannot say so asks when the button is pressed.
		}
	}

	#follow(status: MidiStatus): void {
		const before = this.device;
		this.#status = status;
		if (this.device !== before) this.#hasHeard = this.#isSilent = false;
		const { step, device } = this.#setup;
		if (step !== 'done' && device !== undefined && !this.#devices.includes(device)) this.#setup = NEW_SETUP;
	}

	#hear(note: NoteEvent): void {
		const { type, midi, time, device = '' } = note;
		if (device === this.device && !this.#isSettingUp) for (const listener of this.#noteListeners) listener(note);
		if (type !== 'on') return;
		const last = this.#last;
		this.#last = note;
		if (last?.midi === midi && last.device === note.device && time - last.time < COPY_WITHIN) return;
		if (this.#isSettingUp) {
			const next = hearKey(this.#setup, midi, device);
			this.#hasHeard = true;
			if (next === this.#setup) return;
			this.#setup = next;
			if (next.map && next.device !== undefined) this.#save(next.device, { layout: 'heard', map: next.map });
		} else if (device === this.device) {
			this.#hasHeard = true;
			const secondsAgo = Math.max(0, performance.now() - time) / 1000;
			for (const listener of this.#listeners) listener(midi, secondsAgo);
		}
	}

	/** Keeps the keys of a device, which becomes the FM-1. */
	#save(device: string, keys: DeviceKeys): void {
		this.#keys = [...this.#keys.filter((saved) => saved.device !== device), { device, keys }];
		if (this.#storage) saveKeys(this.#storage, this.#keys);
	}
}

/** The one link of the site. */
export const fm1 = new Fm1Link();
