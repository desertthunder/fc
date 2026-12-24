import { expect, it } from 'vitest';
import { toInt16, writeWavHeader } from './wav';

it('gives back every 16-bit sample a browser turned into a fraction, and keeps louder ones in range', () => {
	for (const sample of [-0x8000, -1234, -1, 0, 1, 1234, 0x7fff]) expect(toInt16(sample / 0x8000)).toBe(sample);
	expect(toInt16(1.5)).toBe(0x7fff);
	expect(toInt16(-1.5)).toBe(-0x8000);
});

it('writes the header of a stereo file', () => {
	const view = new DataView(writeWavHeader(44_100, 400).buffer);
	const text = (at: number) => String.fromCharCode(...new Uint8Array(view.buffer, at, 4));
	expect([text(0), text(8), text(12), text(36)]).toEqual(['RIFF', 'WAVE', 'fmt ', 'data']);
	expect([view.getUint32(4, true), view.getUint32(40, true)]).toEqual([436, 400]);
	expect([view.getUint16(22, true), view.getUint32(24, true), view.getUint32(28, true)]).toEqual([2, 44_100, 176_400]);
});
