/** Stereo WAV files of 16-bit samples, which is what the FM-1 sends over USB. */

export const WAV_HEADER_BYTES = 44;
export const CHANNELS = 2;
/** A frame is one sample of each channel. */
export const FRAME_BYTES = CHANNELS * Int16Array.BYTES_PER_ELEMENT;
/** The most sound a WAV file holds, since it writes its size in 32 bits. */
export const MAX_DATA_BYTES = Math.floor((0xffff_ffff - WAV_HEADER_BYTES) / FRAME_BYTES) * FRAME_BYTES;

const RATE_AT = 24;
const DATA_SIZE_AT = 40;
const PCM = 1;

/** The start of a WAV file. The samples follow it, left before right, the low byte first. */
export function writeWavHeader(sampleRate: number, dataBytes: number): Uint8Array<ArrayBuffer> {
	const bytes = new Uint8Array(WAV_HEADER_BYTES);
	const view = new DataView(bytes.buffer);
	const writeText = (at: number, text: string) => bytes.set(new TextEncoder().encode(text), at);
	writeText(0, 'RIFF');
	view.setUint32(4, WAV_HEADER_BYTES - 8 + dataBytes, true);
	writeText(8, 'WAVEfmt ');
	view.setUint32(16, 16, true);
	view.setUint16(20, PCM, true);
	view.setUint16(22, CHANNELS, true);
	view.setUint32(RATE_AT, sampleRate, true);
	view.setUint32(28, sampleRate * FRAME_BYTES, true);
	view.setUint16(32, FRAME_BYTES, true);
	view.setUint16(34, 16, true);
	writeText(36, 'data');
	view.setUint32(DATA_SIZE_AT, dataBytes, true);
	return bytes;
}

/** Reads back what `writeWavHeader` wrote. */
export function readWavHeader(bytes: Uint8Array): { sampleRate: number; dataBytes: number } {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	return { sampleRate: view.getUint32(RATE_AT, true), dataBytes: view.getUint32(DATA_SIZE_AT, true) };
}

/** A sample between -1 and 1 as 16 bits. The scale is the browser's own, so 16-bit sound comes back unchanged. */
export function toInt16(sample: number): number {
	return Math.max(-0x8000, Math.min(0x7fff, Math.round(sample * 0x8000)));
}
