import { type PaintRun, SCREEN_SIZE, type ScreenPicture } from './screen-picture';

/** What a message said about the screen. */
export type ScreenNews = {
	/** Whether it changed the picture. */
	readonly isDrawn: boolean;
	/** Whether this message or one before it was lost or damaged, so the whole screen has to be sent again. */
	readonly isIncomplete: boolean;
};

/** Reads one SysEx message into the picture. `undefined` when it does not belong to the format. */
export type ReadScreen = (message: Uint8Array) => ScreenNews | undefined;

/** A format in which firmware sends its screen over USB MIDI, for as long as it is asked to. */
export type ScreenFormat = {
	/** Asks for what changes, or for the whole screen and then what changes. */
	readonly ask: (isWhole: boolean) => Uint8Array;
	/** Tells the firmware to stop at once. Without it, the firmware stops when it is no longer asked. */
	readonly stop?: Uint8Array;
	/** Starts to read. A reader looks for lost messages only among the ones it was given. */
	readonly createReader: (picture: ScreenPicture) => ReadScreen;
};

const DRAWN: ScreenNews = { isDrawn: true, isIncomplete: false };
/** The firmware sends its screen, but nothing of it is in this message. */
const ANSWERED: ScreenNews = { isDrawn: false, isIncomplete: false };
const DAMAGED: ScreenNews = { isDrawn: false, isIncomplete: true };

const BIG_SCREEN_START = [0xf0, 0x7d, 0x46, 0x53];
const ROW = 1;
/** The bytes before a row's first run, and the ones of a run. */
const ROW_HEAD = 9;
const RUN_BYTES = 4;

/** Reads a message that has part of one row. */
function readRow(message: Uint8Array, picture: ScreenPicture): ScreenNews {
	const y = message[5] | (message[6] << 7);
	const x = message[7] | (message[8] << 7);
	const paint = picture.paintIn({ x, y, width: SCREEN_SIZE - x, height: 1 });
	const end = message.length - 1;
	if (!paint || (end - ROW_HEAD) % RUN_BYTES !== 0) return DAMAGED;
	for (let at = ROW_HEAD; at < end; at += RUN_BYTES) {
		const color = message[at + 1] | (message[at + 2] << 7) | (message[at + 3] << 14);
		if (color > 0xffff || !paint(message[at], color)) return DAMAGED;
	}
	return DRAWN;
}

/**
 * Version 1 of FM-1 Big Screen, by Patrick F. Kellogg (MIT):
 * https://github.com/pfkellogg/fm1_open/tree/screen-out/screen_mirror
 *
 * Firmware that sends version 2 (https://github.com/konsumer/foma/tree/main/bigscreen) answers this one too. Its
 * messages have no count, so one that is lost goes unseen.
 */
export const BIG_SCREEN: ScreenFormat = {
	ask: (isWhole) => Uint8Array.from([...BIG_SCREEN_START, isWhole ? 1 : 0, 0xf7]),
	createReader: (picture) => (message) => {
		const isRow = BIG_SCREEN_START.every((byte, at) => message[at] === byte) && message[4] === ROW;
		// A shorter one is an ask that came back.
		return isRow && message.length > ROW_HEAD + RUN_BYTES ? readRow(message, picture) : undefined;
	}
};

const MIRROR_START = [0x00, 0x59];
const Command = { ask: 0x50, area: 0x51, fill: 0x52 } as const;
const Ask = { stop: 0, changes: 1, whole: 2 } as const;
/** The bytes before a mirror message's body: the start, the command and the length of the body. */
const MIRROR_HEAD = 6;
/** The bytes before the pixels of an area: where it is, its size and the message's count. */
const AREA_HEAD = 5;

/** Spreads bytes over 7-bit ones, the lowest bits first. */
function pack(bytes: readonly number[]): number[] {
	const packed: number[] = [];
	let bits = 0;
	let count = 0;
	for (const byte of bytes) {
		bits |= byte << count;
		for (count += 8; count >= 7; count -= 7) {
			packed.push(bits & 0x7f);
			bits >>= 7;
		}
	}
	return count > 0 ? [...packed, bits] : packed;
}

function unpack(packed: Uint8Array): Uint8Array {
	const bytes = new Uint8Array(Math.floor((packed.length * 7) / 8));
	let bits = 0;
	let count = 0;
	let at = 0;
	for (const byte of packed) {
		bits |= byte << count;
		count += 7;
		if (count < 8) continue;
		bytes[at++] = bits & 0xff;
		bits >>= 8;
		count -= 8;
	}
	return bytes;
}

const checkOf = (body: Iterable<number>): number => {
	let sum = 0;
	for (const byte of body) sum += byte;
	return ~sum & 0xff;
};

const askMirror = (what: number): Uint8Array =>
	Uint8Array.from([0xf0, ...pack([...MIRROR_START, Command.ask, 1, 0, 0, what, checkOf([what])]), 0xf7]);

/** The command and the body of a mirror message. The body is `undefined` when it is damaged. */
function openMirrorMessage(message: Uint8Array): { command: number; body: Uint8Array | undefined } | undefined {
	const bytes = unpack(message.subarray(1, -1));
	if (bytes.length <= MIRROR_HEAD || MIRROR_START.some((byte, at) => bytes[at] !== byte)) return undefined;
	const length = bytes[3] | (bytes[4] << 8) | (bytes[5] << 16);
	const body = bytes.subarray(MIRROR_HEAD, -1);
	const isWhole = body.length === length && bytes.at(-1) === checkOf(body);
	return { command: bytes[2], body: isWhole ? body : undefined };
}

/** Paints the pixels of an area from their code. Returns whether the code was right. */
function paintCode(code: Uint8Array, paint: PaintRun): boolean {
	const kept = new Uint16Array(64);
	let color = 0;
	for (let at = 0; at < code.length; at++) {
		const step = code[at];
		let count = 1;
		if (step < 0x80) count = step + 1;
		else if (step < 0xc0) color = kept[step & 63];
		else {
			if (at + 2 >= code.length) return false;
			color = (code[at + 1] << 8) | code[at + 2];
			kept[(Math.imul(color, 40503) >>> 10) & 63] = color;
			count = (step & 63) + 1;
			at += 2;
		}
		if (!paint(count, color)) return false;
	}
	return true;
}

/** Reads the body of a message that has an area, either its pixels or one color for all of it. */
function readArea(command: number, body: Uint8Array, picture: ScreenPicture): boolean {
	const [x, y, width, height] = body;
	const paint = picture.paintIn({ x, y, width, height });
	if (!paint) return false;
	if (command === Command.fill) return body.length === 7 && paint(width * height, (body[5] << 8) | body[6]);
	// An area that got too few pixels has no room for one more, but has room for the missing ones.
	return paintCode(body.subarray(AREA_HEAD), paint) && !paint(1, 0);
}

/**
 * The screen mirror of fm1-base, by Charles Vestal, as `device/mirror.c` in https://github.com/charlesvestal/fm1-base
 * describes it. That file is under MPL-2.0, and nothing here is copied from it.
 *
 * Firmware updates use messages with the same start, so these go only to a device that is known to be the FM-1.
 */
export const FM1_BASE_MIRROR: ScreenFormat = {
	ask: (isWhole) => askMirror(isWhole ? Ask.whole : Ask.changes),
	stop: askMirror(Ask.stop),
	createReader: (picture) => {
		let nextCount: number | undefined;
		return (message) => {
			const opened = openMirrorMessage(message);
			if (!opened) return undefined;
			const { command, body } = opened;
			// The answer to an ask. One of a single byte is an ask that came back.
			if (command === Command.ask && body && body.length > 1) return ANSWERED;
			if (command !== Command.area && command !== Command.fill) return undefined;
			if (!body || body.length < AREA_HEAD) return DAMAGED;
			const count = body[4];
			const isOneLost = nextCount !== undefined && count !== nextCount;
			nextCount = (count + 1) & 0xff;
			return readArea(command, body, picture) ? { isDrawn: true, isIncomplete: isOneLost } : DAMAGED;
		};
	}
};

/** Every format the page reads, in the order it asks. */
export const SCREEN_FORMATS: readonly ScreenFormat[] = [BIG_SCREEN, FM1_BASE_MIRROR];
