import { type ReadScreen, SCREEN_FORMATS, type ScreenFormat } from './screen-formats';
import { ScreenPicture } from './screen-picture';
import { createSysexReader } from './sysex';

/** In milliseconds. Firmware stops sending 3 seconds after the last ask, or 6 in the format of fm1-base. */
const ASK_EVERY = 1000;
/** After this many asks with no picture, the page says so. With no answer either, the asking ends. */
const ASKS_UNANSWERED = 5;

/** The parts of `navigator` this needs. */
export type ScreenNavigator = {
	requestMIDIAccess?: (options: MIDIOptions) => Promise<MIDIAccess>;
	permissions: Pick<Permissions, 'query'>;
};

/** Whether the page may use SysEx, which the browser allows apart from the rest of MIDI. */
export type ScreenAccess = 'idle' | 'asking' | 'allowed' | 'blocked' | 'unsupported';

/** Windows puts a number after the name of each port. */
const withoutNumber = (name: string | null) => (name ?? '').replace(/\s+\d+$/, '');

/** Asks the FM-1 for its screen and keeps the picture, for as long as the page shows it. */
export class ScreenLink {
	readonly picture = new ScreenPicture();
	readonly #navigator: ScreenNavigator;
	readonly #onDraw: () => void;
	#access = $state<ScreenAccess>('idle');
	#hasPicture = $state(false);
	#isUnanswered = $state(false);
	#isLate = $state(false);
	#midi: MIDIAccess | undefined;
	/** The name of the FM-1. */
	#device: string | undefined;
	#input: MIDIInput | undefined;
	#output: MIDIOutput | undefined;
	#timer: ReturnType<typeof setInterval> | undefined;
	#isWatched = true;
	#isClosed = false;
	/** The format the firmware answered in. */
	#format: ScreenFormat | undefined;
	#readers: readonly { readonly format: ScreenFormat; readonly read: ReadScreen }[] = [];
	#asks = 0;
	#needsWhole = true;

	/** `onDraw` is called after each change of the picture, up to some hundred times a second. */
	constructor(onDraw: () => void, nav: ScreenNavigator = navigator) {
		this.#onDraw = onDraw;
		this.#navigator = nav;
	}

	get access(): ScreenAccess {
		return this.#access;
	}

	/** Whether the FM-1 that is linked has sent some of its screen. */
	get hasPicture(): boolean {
		return this.#hasPicture;
	}

	/** Whether the FM-1 was asked and did not answer. */
	get isUnanswered(): boolean {
		return this.#isUnanswered;
	}

	/** Whether the FM-1 answers but has sent nothing of its screen, as firmware may until it draws something new. */
	get isBlank(): boolean {
		return this.#isLate && !this.#hasPicture;
	}

	/** Starts at once when the browser will not ask the visitor first. */
	async openIfAllowed(): Promise<void> {
		if (!this.#navigator.requestMIDIAccess) return void (this.#access = 'unsupported');
		try {
			// TypeScript leaves out `sysex`.
			const { state } = await this.#navigator.permissions.query({ name: 'midi', sysex: true } as PermissionDescriptor);
			if (state === 'granted' && this.#access === 'idle') await this.open();
		} catch {
			// A browser that cannot say so asks when the button is pressed.
		}
	}

	/** Asks the browser for MIDI with SysEx. Call it from a press, since the browser may ask the visitor. */
	async open(): Promise<void> {
		if (!this.#navigator.requestMIDIAccess) return void (this.#access = 'unsupported');
		if (this.#isClosed || this.#access === 'asking' || this.#access === 'allowed') return;
		this.#access = 'asking';
		try {
			const midi = await this.#navigator.requestMIDIAccess({ sysex: true });
			if (this.#isClosed) return;
			this.#midi = midi;
			midi.onstatechange = () => this.#findPorts();
			this.#access = 'allowed';
			this.#findPorts();
		} catch {
			this.#access = 'blocked';
		}
	}

	/** Sets which device is the FM-1. Only that one is ever asked. */
	follow(device: string | undefined): void {
		this.#device = device;
		this.#findPorts();
	}

	/** Says whether anyone can see the page. The FM-1 is asked only while someone can. */
	watch(isWatched: boolean): void {
		if (isWatched === this.#isWatched) return;
		this.#isWatched = isWatched;
		if (isWatched) this.#start();
		else this.#stop();
	}

	/** Asks a firmware that did not answer once more. */
	retry(): void {
		this.#stop();
		this.#start();
	}

	close(): void {
		this.#isClosed = true;
		this.#stop();
		if (this.#midi) this.#midi.onstatechange = null;
		if (this.#input) this.#input.onmidimessage = null;
		this.#input = this.#output = undefined;
	}

	/** Runs again whenever a device is plugged in, removed or opened. */
	#findPorts(): void {
		const isThere = (port: MIDIPort) => port.state === 'connected';
		const inputs = this.#device === undefined ? [] : [...(this.#midi?.inputs.values() ?? [])];
		const outputs = [...(this.#midi?.outputs.values() ?? [])].filter(isThere);
		// One is enough when the FM-1 shows up as two ports with one name. With both, each message would come twice.
		const input = inputs.find((port) => isThere(port) && port.name === this.#device);
		const output =
			input &&
			(outputs.find(({ name }) => name === input.name) ??
				outputs.find(({ name }) => withoutNumber(name) === withoutNumber(input.name)));
		if (input === this.#input && output === this.#output) return;
		this.#stop();
		if (this.#input) this.#input.onmidimessage = null;
		this.#input = input;
		this.#output = output;
		this.#format = undefined;
		this.#hasPicture = false;
		// What another FM-1 or firmware showed is not part of the next picture.
		this.picture.clear();
		if (input) {
			const read = createSysexReader((message) => this.#read(message));
			input.onmidimessage = ({ data }) => data && read(data);
		}
		this.#start();
	}

	#start(): void {
		// An FM-1 with no output cannot be asked, and so counts as one that does not answer.
		if (!this.#input || !this.#isWatched || this.#isClosed) return;
		this.#asks = 0;
		this.#isUnanswered = this.#isLate = false;
		this.#needsWhole = true;
		this.#readers = SCREEN_FORMATS.map((format) => ({ format, read: format.createReader(this.picture) }));
		this.#timer = setInterval(() => this.#ask(), ASK_EVERY);
		this.#ask();
	}

	#stop(): void {
		if (this.#timer === undefined) return;
		clearInterval(this.#timer);
		this.#timer = undefined;
		if (this.#format?.stop) this.#send(this.#format.stop);
	}

	#ask(): void {
		if (this.#format) {
			this.#send(this.#format.ask(this.#needsWhole));
			this.#needsWhole = false;
			if (this.#asks === ASKS_UNANSWERED) this.#isLate = true;
			else this.#asks++;
		} else if (this.#asks === ASKS_UNANSWERED) {
			this.#stop();
			this.#isUnanswered = true;
		} else {
			// One format at a time, so that firmware that answers the first is never asked in the second.
			this.#send(SCREEN_FORMATS[this.#asks % SCREEN_FORMATS.length].ask(true));
			this.#asks++;
		}
	}

	#send(message: Uint8Array): void {
		try {
			this.#output?.send(message);
		} catch {
			// The FM-1 was just unplugged. The browser says so next.
		}
	}

	#read(message: Uint8Array): void {
		// What is still on its way after the last ask would leave the picture half old.
		if (this.#timer === undefined) return;
		for (const { format, read } of this.#readers) {
			if (this.#format && this.#format !== format) continue;
			const news = read(message);
			if (!news) continue;
			if (!this.#format) {
				this.#format = format;
				// Another page or app may have asked for what came. That says nothing about the rest of the screen.
				this.#needsWhole = this.#asks <= SCREEN_FORMATS.indexOf(format);
			}
			if (news.isIncomplete) this.#needsWhole = true;
			if (news.isDrawn) {
				this.#hasPicture = true;
				this.#onDraw();
			}
			return;
		}
	}
}
