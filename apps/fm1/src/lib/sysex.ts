const START = 0xf0;
const END = 0xf7;
/** The first of the one-byte messages, such as the clock, that may come inside another message. */
const REAL_TIME = 0xf8;
/** Longer than any message of a screen format, so that a device that never ends one does not fill the memory. */
const LONGEST = 4096;

/**
 * Puts SysEx messages together, since a browser may hand one over in pieces. `onMessage` gets each whole message with
 * its first and last byte.
 */
export function createSysexReader(onMessage: (message: Uint8Array) => void): (bytes: Uint8Array) => void {
	let message: number[] = [];
	return (bytes) => {
		for (const byte of bytes) {
			if (byte >= REAL_TIME) continue;
			if (byte === START) message = [START];
			else if (message.length === 0) continue;
			else if (byte === END) {
				onMessage(Uint8Array.from([...message, END]));
				message = [];
			} else if (byte >= 0x80 || message.length >= LONGEST) message = [];
			else message.push(byte);
		}
	};
}
