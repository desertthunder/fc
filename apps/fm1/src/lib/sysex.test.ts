import { expect, it } from 'vitest';
import { createSysexReader } from './sysex';

const readAll = (...pieces: number[][]) => {
	const messages: number[][] = [];
	const read = createSysexReader((message) => messages.push([...message]));
	for (const piece of pieces) read(Uint8Array.from(piece));
	return messages;
};

it('puts together a message that comes in pieces, and splits ones that come at once', () => {
	expect(readAll([0xf0, 1], [2], [3, 0xf7, 0xf0, 4, 0xf7])).toEqual([
		[0xf0, 1, 2, 3, 0xf7],
		[0xf0, 4, 0xf7]
	]);
});

it('leaves out the clock inside a message, and notes around it', () => {
	expect(readAll([0x90, 60, 100], [0xf0, 1, 0xf8, 2, 0xf7], [0x80, 60, 0])).toEqual([[0xf0, 1, 2, 0xf7]]);
});

it('drops a message that is cut short', () => {
	expect(readAll([0xf0, 1, 0x90, 60, 100, 0xf7], [0xf0, 2, 0xf0, 3, 0xf7])).toEqual([[0xf0, 3, 0xf7]]);
});

it('gives up on a message that never ends', () => {
	expect(readAll([0xf0, ...Array.from({ length: 5000 }, () => 1), 0xf7], [0xf0, 2, 0xf7])).toEqual([[0xf0, 2, 0xf7]]);
});
