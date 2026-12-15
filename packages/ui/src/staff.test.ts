import { describe, expect, it } from 'vitest';
import { NOTE_NAMES_FLAT } from '@fc/theory';
import { beamGroups, BOTTOM_LINE, describeStaff, staffBar, writtenPitch } from './staff';
import type { TabBar } from './tab';

/** Shorthand for the events of a bar: a note's written name and octave, or "rest", with its length. */
const read = (bar: TabBar, slots = 8, flat = false) =>
	staffBar(bar, slots, undefined, flat ? NOTE_NAMES_FLAT : undefined).map(
		({ at, value, notes }) =>
			`${at} ${notes.map((note) => `${note.accidental ?? ''}${note.name}${note.octave}`).join('+') || 'rest'} ${value.dotted ? 'dotted ' : ''}${value.name}`
	);

describe('writtenPitch', () => {
	it('writes guitar an octave above where it sounds', () => {
		expect(writtenPitch({ string: 6, fret: 0 })).toMatchObject({ name: 'E', octave: 3 });
		expect(writtenPitch({ string: 1, fret: 0 })).toMatchObject({ name: 'E', octave: 5 });
		expect(writtenPitch({ string: 3, fret: 2 })).toMatchObject({ name: 'A', octave: 4 });
	});

	it('writes a harmonic at the pitch it sounds', () => {
		expect(writtenPitch({ string: 1, fret: 12, harmonic: 'natural' })).toMatchObject({ name: 'E', octave: 6 });
		expect(writtenPitch({ string: 6, fret: 7, harmonic: 'natural' })).toMatchObject({ name: 'B', octave: 4 });
		expect(writtenPitch({ string: 3, fret: 2, harmonic: 'artificial' })).toMatchObject({ name: 'A', octave: 5 });
	});

	it('puts E4 on the bottom line', () => {
		expect(writtenPitch({ string: 4, fret: 2 }).step).toBe(BOTTOM_LINE);
	});

	it('spells with the names it is given, which sets the line', () => {
		const sharp = writtenPitch({ string: 5, fret: 1 });
		const flat = writtenPitch({ string: 5, fret: 1 }, undefined, NOTE_NAMES_FLAT);
		expect([sharp.name, flat.name]).toEqual(['A♯', 'B♭']);
		expect(flat.step - sharp.step).toBe(1);
	});
});

describe('staffBar', () => {
	it('lets each note last until the next starts', () => {
		const bar: TabBar = [
			{ string: 3, fret: 2, at: 0 },
			{ string: 3, fret: 4, at: 2 },
			{ string: 2, fret: 1, at: 4 },
			{ string: 2, fret: 3, at: 5 }
		];
		expect(read(bar)).toEqual(['0 A4 quarter', '2 B4 quarter', '4 C5 eighth', '5 D5 dotted quarter']);
	});

	it('fills the start of a bar, and what a note cannot fill, with rests', () => {
		expect(read([{ string: 3, fret: 2, at: 3 }])).toEqual(['0 rest dotted quarter', '3 A4 half', '7 rest eighth']);
		expect(
			read([
				{ string: 3, fret: 2, at: 0 },
				{ string: 3, fret: 2, at: 5 }
			])
		).toEqual(['0 A4 half', '4 rest eighth', '5 A4 dotted quarter']);
	});

	it('writes a whole rest for an empty bar', () => {
		expect(read([])).toEqual(['0 rest whole']);
	});

	it('reads sixteenths when a bar has sixteen slots', () => {
		const bar: TabBar = [
			{ string: 1, fret: 0, at: 0 },
			{ string: 1, fret: 2, at: 3 },
			{ string: 1, fret: 3, at: 4 }
		];
		expect(read(bar, 16)).toEqual(['0 E5 dotted eighth', '3 ♯F♯5 sixteenth', '4 G5 dotted half']);
	});

	it('marks a sharp once a bar, and a natural that cancels it', () => {
		const bar: TabBar = [
			{ string: 2, fret: 4, at: 0 },
			{ string: 2, fret: 4, at: 2 },
			{ string: 2, fret: 3, at: 4 },
			{ string: 2, fret: 4, at: 6 }
		];
		expect(read(bar)).toEqual(['0 ♯D♯5 quarter', '2 D♯5 quarter', '4 ♮D5 quarter', '6 ♯D♯5 quarter']);
	});

	it('marks flats when spelled with flats', () => {
		expect(read([{ string: 2, fret: 4, at: 0 }], 8, true)).toEqual(['0 ♭E♭5 whole']);
	});

	it('stacks notes that sound together, lowest first', () => {
		const bar: TabBar = [
			{ string: 1, fret: 0, at: 0 },
			{ string: 6, fret: 0, at: 0 }
		];
		expect(read(bar)).toEqual(['0 E3+E5 whole']);
		expect(staffBar(bar, 8)[0].notes.map((note) => note.index)).toEqual([1, 0]);
	});
});

describe('beamGroups', () => {
	const eighths: TabBar = Array.from({ length: 8 }, (_, at) => ({ string: 1, fret: at, at }));

	it('beams eighths by half bar', () => {
		expect(beamGroups(staffBar(eighths, 8), 8)).toEqual([
			[0, 1, 2, 3],
			[4, 5, 6, 7]
		]);
	});

	it('beams by the beat once a bar has sixteenths', () => {
		const bar: TabBar = Array.from({ length: 16 }, (_, at) => ({ string: 1, fret: at, at }));
		expect(beamGroups(staffBar(bar, 16), 16)).toEqual([
			[0, 1, 2, 3],
			[4, 5, 6, 7],
			[8, 9, 10, 11],
			[12, 13, 14, 15]
		]);
	});

	it('breaks a beam at a rest or a longer note', () => {
		const bar: TabBar = [
			{ string: 1, fret: 0, at: 1 },
			{ string: 1, fret: 1, at: 2 },
			{ string: 1, fret: 2, at: 3 },
			{ string: 1, fret: 3, at: 4 }
		];
		expect(beamGroups(staffBar(bar, 8), 8)).toEqual([[1, 2, 3]]);
	});
});

describe('describeStaff', () => {
	it('names each note with its octave and length, and the current note', () => {
		const bars: TabBar[] = [
			[
				{ string: 5, fret: 1, at: 2 },
				{ string: 5, fret: 2, at: 4 }
			],
			[]
		];
		expect(describeStaff(bars, { current: { bar: 0, note: 1 } })).toBe(
			'Bar 1: quarter rest. A sharp 3, quarter. B 3, half, current note. Bar 2: whole rest.'
		);
	});

	it('reads notes that sound together as one', () => {
		const bars: TabBar[] = [
			[
				{ string: 1, fret: 0, at: 0 },
				{ string: 2, fret: 0, at: 0 }
			]
		];
		expect(describeStaff(bars)).toBe('Bar 1: B 4 and E 5 together, whole.');
	});
});
