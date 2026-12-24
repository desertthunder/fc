import { describe, expect, it } from 'vitest';
import { BIG_SCREEN, FM1_BASE_MIRROR, type ScreenFormat } from './screen-formats';
import { SCREEN_SIZE, ScreenPicture } from './screen-picture';
import { bigScreenRow, mirrorFill, mirrorMessage } from './testing/screen-messages';

const RED = 0xf800;
const GREEN = 0x07e0;
const BLUE = 0x001f;
const WHITE = 0xffff;

const read = (format: ScreenFormat) => {
	const picture = new ScreenPicture();
	const reader = format.createReader(picture);
	return {
		take: (bytes: readonly number[]) => reader(Uint8Array.from(bytes)),
		/** The colors of pixels in a row, a letter each. */
		row: (y: number, x: number, count: number) =>
			Array.from({ length: count }, (_, step) => {
				const at = (y * SCREEN_SIZE + x + step) * 4;
				const color = picture.data.slice(at, at + 4).join();
				return { '255,0,0,255': 'r', '0,255,0,255': 'g', '0,0,255,255': 'b', '255,255,255,255': 'w' }[color] ?? '.';
			}).join('')
	};
};

const bytes = (hex: string) => hex.split(' ').map((byte) => parseInt(byte, 16));
const DRAWN = { isDrawn: true, isIncomplete: false };
const DAMAGED = { isDrawn: false, isIncomplete: true };

describe('FM-1 Big Screen', () => {
	it('asks as the format says', () => {
		expect([...BIG_SCREEN.ask(true)]).toEqual(bytes('f0 7d 46 53 01 f7'));
		expect([...BIG_SCREEN.ask(false)]).toEqual(bytes('f0 7d 46 53 00 f7'));
	});

	it('paints the runs of a row', () => {
		const { take, row } = read(BIG_SCREEN);
		// Row 130, column 236: 3 red pixels and 1 green one.
		expect(take(bytes('f0 7d 46 53 01 02 01 6c 01 03 00 70 03 01 60 0f 00 f7'))).toEqual(DRAWN);
		expect(row(130, 234, 6)).toBe('..rrrg');
		expect(row(131, 0, 4)).toBe('....');
	});

	it('paints over what was there, and leaves the rest', () => {
		const { take, row } = read(BIG_SCREEN);
		take(bigScreenRow(0, 0, [[8, WHITE]]));
		take(bigScreenRow(0, 2, [[3, BLUE]]));
		expect(row(0, 0, 9)).toBe('wwbbbwww.');
	});

	it.each([
		['goes past the end of the row', bigScreenRow(0, 238, [[3, RED]])],
		['is below the screen', bigScreenRow(240, 0, [[3, RED]])],
		['ends inside a run', [...bigScreenRow(0, 0, [[3, RED]]).slice(0, -1), 4, 0, 0xf7]],
		['has a color of more than 16 bits', bytes('f0 7d 46 53 01 00 00 00 00 01 00 00 04 f7')]
	])('calls a row damaged that %s', (_, message) => {
		expect(read(BIG_SCREEN).take(message)).toEqual(DAMAGED);
	});

	it.each([
		['an ask that comes back', [...BIG_SCREEN.ask(true)]],
		['the name of a sound', bytes('f0 7d 46 53 02 54 31 20 46 4d 36 20 49 43 45 20 42 45 4c 4c f7')],
		['a message of the mirror', mirrorFill({ x: 0, y: 0, width: 1, height: 1 }, 0, RED)]
	])('passes over %s', (_, message) => {
		expect(read(BIG_SCREEN).take(message)).toBeUndefined();
	});
});

describe('The mirror of fm1-base', () => {
	const area = { x: 0, y: 0, width: 4, height: 1 };

	it('asks as the format says', () => {
		expect([...FM1_BASE_MIRROR.ask(true)]).toEqual(bytes('f0 00 32 41 0a 00 00 00 01 7d 01 f7'));
		expect([...FM1_BASE_MIRROR.ask(false)]).toEqual(bytes('f0 00 32 41 0a 00 00 40 00 7e 01 f7'));
		expect([...(FM1_BASE_MIRROR.stop ?? [])]).toEqual(bytes('f0 00 32 41 0a 00 00 00 00 7f 01 f7'));
	});

	it('paints an area from its pixel code, row by row', () => {
		const { take, row } = read(FM1_BASE_MIRROR);
		// 3 by 2 pixels from column 2 of row 3: 2 red, 1 green, red as kept before, and 2 more of it.
		const message = 'f0 00 32 45 6a 00 00 00 01 03 06 08 38 10 18 3e 00 40 0f 00 17 19 60 3e f7';
		expect(take(bytes(message))).toEqual(DRAWN);
		expect([row(3, 1, 5), row(4, 1, 5)]).toEqual(['.rrg.', '.rrr.']);
	});

	it('fills an area with one color', () => {
		const { take, row } = read(FM1_BASE_MIRROR);
		expect(take(bytes('f0 00 32 49 3a 00 00 00 05 14 08 08 40 00 60 07 5a f7'))).toEqual(DRAWN);
		expect([19, 20, 21, 22].map((y) => row(y, 9, 6))).toEqual(['......', '.bbbb.', '.bbbb.', '......']);
	});

	it('starts each area with black', () => {
		const { take, row } = read(FM1_BASE_MIRROR);
		take(mirrorFill(area, 0, WHITE));
		take(mirrorMessage(0x51, [0, 0, 4, 1, 1, 0x01, 0xc1, 0xf8, 0x00]));
		expect(row(0, 0, 4)).toBe('..rr');
	});

	it('sees that a message was lost, once', () => {
		const { take, row } = read(FM1_BASE_MIRROR);
		expect(take(mirrorFill(area, 255, RED))).toEqual(DRAWN);
		expect(take(mirrorFill(area, 0, GREEN))).toEqual(DRAWN);
		expect(take(mirrorFill(area, 2, BLUE))).toEqual({ isDrawn: true, isIncomplete: true });
		expect(row(0, 0, 4)).toBe('bbbb');
		expect(take(mirrorFill(area, 3, WHITE))).toEqual(DRAWN);
	});

	it('takes the answer to an ask as news, with nothing drawn', () => {
		const answer = mirrorMessage(0x50, [5, 1, 239, 239]);
		expect(read(FM1_BASE_MIRROR).take(answer)).toEqual({ isDrawn: false, isIncomplete: false });
	});

	const fill = mirrorFill(area, 0, RED);
	it.each([
		['fails its check', fill.with(-3, fill.at(-3)! ^ 1)],
		['lost its end', [...fill.slice(0, -4), 0xf7]],
		['has too few pixels', mirrorMessage(0x51, [0, 0, 4, 1, 0, 0x02])],
		['has too many pixels', mirrorMessage(0x51, [0, 0, 4, 1, 0, 0x04])],
		['ends inside a color', mirrorMessage(0x51, [0, 0, 4, 1, 0, 0xc3, 0xf8])],
		['is not on the screen', mirrorFill({ ...area, x: 238 }, 0, RED)],
		['has no width', mirrorFill({ ...area, width: 0 }, 0, RED)],
		['has no area', mirrorMessage(0x51, [0, 0])]
	])('calls a message damaged that %s', (_, message) => {
		expect(read(FM1_BASE_MIRROR).take(message)).toEqual(DAMAGED);
	});

	it.each([
		['an ask that comes back', [...FM1_BASE_MIRROR.ask(true)]],
		[
			"the answer to a firmware update's first message",
			mirrorMessage(
				0x11,
				Array.from({ length: 27 }, () => 65)
			)
		],
		[
			'the state of the keys',
			mirrorMessage(
				0x53,
				Array.from({ length: 27 }, () => 0)
			)
		],
		['a message of Big Screen', bigScreenRow(0, 0, [[3, RED]])]
	])('passes over %s', (_, message) => {
		expect(read(FM1_BASE_MIRROR).take(message)).toBeUndefined();
	});
});
