import type { Area } from '../screen-picture.ts';

/** A row of FM-1 Big Screen, from column `x`. Each run is a count and an RGB565 color. */
export function bigScreenRow(y: number, x: number, runs: readonly (readonly [number, number])[]): number[] {
	const split = (value: number) => [value % 128, Math.floor(value / 128)];
	const bytes = runs.flatMap(([count, color]) => [count, color % 128, Math.floor(color / 128) % 128, color >> 14]);
	return [0xf0, 0x7d, 0x46, 0x53, 1, ...split(y), ...split(x), ...bytes, 0xf7];
}

/** A message of fm1-base's mirror. */
export function mirrorMessage(command: number, body: readonly number[]): number[] {
	const sum = body.reduce((total, byte) => total + byte, 0);
	const bytes = [0x00, 0x59, command, body.length % 256, body.length >> 8, 0, ...body, 255 - (sum % 256)];
	const bits = bytes.flatMap((byte) => Array.from({ length: 8 }, (_, bit) => (byte >> bit) & 1));
	const packed: number[] = [];
	for (let at = 0; at < bits.length; at += 7)
		packed.push(bits.slice(at, at + 7).reduce((value, bit, place) => value + bit * 2 ** place, 0));
	return [0xf0, ...packed, 0xf7];
}

/** An area in one color, as fm1-base's mirror sends it. `count` numbers the message. */
export const mirrorFill = ({ x, y, width, height }: Area, count: number, color: number): number[] =>
	mirrorMessage(0x52, [x, y, width, height, count, color >> 8, color % 256]);
