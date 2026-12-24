import { describe, expect, it } from 'vitest';
import { EXAMPLE_SONG } from './example-song';
import { fitSong } from './fit-song';
import type { Channel, LsdjSong } from './lsdj-song';
import type { Meter, Note, Song, Tempo } from './song';

const note = (pitch: number, start: number, length = 1): Note => ({ pitch, start, length, channel: 0 });
const drum = (pitch: number, start: number): Note => ({ pitch, start, length: 0.25, channel: 9 });

const songOf = (
	parts: readonly (readonly Note[])[],
	{
		tempos = [{ beat: 0, bpm: 120 }],
		meters = [{ beat: 0, numerator: 4, denominator: 4 }]
	}: { tempos?: Tempo[]; meters?: Meter[] } = {}
): Song => ({
	name: 'test.mid',
	tracks: parts.map((notes, index) => ({ name: `Track ${index + 1}`, channel: notes[0]?.channel ?? 0, notes })),
	tempos,
	meters,
	ticksPerBeat: 96
});

/** The filled rows of a phrase, each as its row in hex, note and command. */
const show = (fit: LsdjSong, phrase = 0): string[] =>
	(fit.phrases[phrase]?.rows ?? []).flatMap((row, index) => {
		const text = [row.note, row.command].filter(Boolean).join(' ');
		return text ? [`${index.toString(16).toUpperCase()} ${text}`] : [];
	});
/** The phrase numbers a channel plays, from the start of the song. */
const played = (fit: LsdjSong, channel: Channel): number[] =>
	fit.songRows.flatMap((row) => fit.chains[row[channel] ?? -1]?.phrases ?? []);

/** One note a bar, held for the whole bar. */
const barNotes = (pitches: readonly number[]): Note[] => pitches.map((pitch, bar) => note(pitch, bar * 4, 4));

describe('the example song', () => {
	const fit = fitSong(EXAMPLE_SONG);

	it('gives each part a channel and an instrument', () => {
		expect(fit.trackChannels).toEqual(['PU1', 'WAV', 'NOI']);
		expect(fit.instruments.map(({ channel, name }) => `${channel} ${name}`)).toEqual([
			'PU1 LEAD',
			'WAV BASS',
			'NOI KICK',
			'NOI HAT',
			'NOI SNARE'
		]);
		expect(fit.tempo).toBe(104);
		expect(fit.ticksPerRow).toBe(6);
	});

	it('writes the melody, the bass an octave up and the drums', () => {
		expect(show(fit, played(fit, 'PU1')[0])).toEqual(['0 E-4', '4 E-4', '8 F-4', 'C G-4']);
		expect(show(fit, played(fit, 'WAV')[0])).toEqual(['0 C-4', 'F K00']);
		expect(show(fit, played(fit, 'NOI')[0])).toEqual(['0 18', '2 38', '4 38', '6 38', '8 30', 'A 38', 'C 38', 'E 38']);
	});

	it('plays a repeated bar from the same phrase and a repeated chain from the same chain', () => {
		const melody = played(fit, 'PU1');
		expect(melody[4]).toBe(melody[0]);
		expect(new Set(fit.songRows.map((row) => row.NOI)).size).toBe(1);
	});

	it('numbers phrases and chains in the order they are first played, one channel after another', () => {
		const channels = ['PU1', 'WAV', 'NOI'] as const;
		const phraseOrder = [...new Set(channels.flatMap((channel) => played(fit, channel)))];
		const chainOrder = [...new Set(channels.flatMap((channel) => fit.songRows.map((row) => row[channel])))];
		expect(phraseOrder).toEqual([...fit.phrases.keys()]);
		expect(chainOrder).toEqual([...fit.chains.keys()]);
	});
});

describe('the settings', () => {
	it('puts each track on the channel it is given, and leaves out a track with none', () => {
		const song = songOf([barNotes([60]), barNotes([72])]);
		const fit = fitSong(song, { trackChannels: ['PU2', undefined] });
		expect(fit.songRows).toEqual([{ PU2: 0 }]);
		expect(show(fit)).toEqual(['0 C-4']);
		expect(fit.counts).toMatchObject({ notesFitted: 1, notesLeftOut: 0 });
	});

	it.each([
		['top', '0 G-4'],
		['lowest', '0 C-4'],
		['chord', '0 C-4 C47']
	] as const)('keeps the %s of notes that start together', (overlap, row) => {
		const song = songOf([[note(60, 0, 4), note(64, 0, 4), note(67, 0, 4)]]);
		const fit = fitSong(song, { overlaps: { PU1: overlap, PU2: 'top', WAV: 'lowest' } });
		expect(show(fit)).toEqual([row]);
		expect(fit.counts.notesFitted + fit.counts.notesLeftOut).toBe(3);
		expect(fit.counts.notesLeftOut).toBe(overlap === 'chord' ? 0 : 2);
	});

	it('uses the row length it is given', () => {
		const fit = fitSong(songOf([[note(60, 0), note(62, 1), note(64, 2), note(65, 3)]]), { rowsPerBeat: 2 });
		expect(show(fit)).toEqual(['0 C-4', '2 D-4', '4 E-4', '6 F-4', '8 H00']);
		expect(fit.ticksPerRow).toBe(12);
	});

	it.each([
		['sixteenth notes', 1 / 4, 4],
		['triplets', 1 / 3, 3],
		['thirty-second notes', 1 / 8, 8],
		['sixteenth triplets', 1 / 6, 6]
	])('picks a row length for %s', (_, length, rowsPerBeat) => {
		const notes = Array.from({ length: 24 }, (_each, index) => note(60, index * length, length));
		expect(fitSong(songOf([notes])).rowsPerBeat).toBe(rowsPerBeat);
	});

	it('splits the song into chains of the length it is given', () => {
		const fit = fitSong(songOf([barNotes([60, 62, 64, 65, 67])]), { phrasesPerChain: 2 });
		expect(fit.chains.map(({ phrases }) => phrases)).toEqual([[0, 1], [2, 3], [4]]);
		expect(fit.songRows).toEqual([{ PU1: 0 }, { PU1: 1 }, { PU1: 2 }]);
	});

	it('fits only the bars from the first to the last', () => {
		const fit = fitSong(songOf([barNotes([60, 62, 64, 65])]), { firstBar: 2, lastBar: 3 });
		expect(played(fit, 'PU1').map((phrase) => show(fit, phrase))).toEqual([['0 D-4'], ['0 E-4']]);
		expect(fit.phrases.map(({ bar }) => bar)).toEqual([2, 3]);
	});

	it('keeps bars that are out of range inside the song', () => {
		const song = songOf([barNotes([60, 62])]);
		expect(fitSong(song, { firstBar: 9, lastBar: 1 }).phrases.map(({ bar }) => bar)).toEqual([2]);
	});

	it('transposes notes and leaves drums alone', () => {
		const fit = fitSong(songOf([barNotes([60]), [drum(36, 0)]]), { transpose: -2 });
		expect(show(fit, 0)).toEqual(['0 A#3']);
		expect(show(fit, 1)).toEqual(['0 18']);
	});

	it('moves a note below the lowest one up by octaves, and counts it', () => {
		const fit = fitSong(songOf([barNotes([22])]));
		expect(show(fit)).toEqual(['0 A#2']);
		expect(fit.counts.notesShiftedByOctaves).toBe(1);
	});
});

describe('bars', () => {
	it('ends a short bar with a hop on every channel', () => {
		const meters = [{ beat: 0, numerator: 3, denominator: 4 }];
		const fit = fitSong(songOf([[note(60, 0, 3), note(62, 3, 3)], [drum(36, 0)]], { meters }));
		expect(show(fit, 0)).toEqual(['0 C-4', 'C H00']);
		expect(show(fit, played(fit, 'NOI')[1])).toEqual(['C H00']);
	});

	it('splits a long bar over two phrases', () => {
		const meters = [{ beat: 0, numerator: 5, denominator: 4 }];
		const fit = fitSong(songOf([[note(60, 0, 4), note(62, 4, 1)]], { meters }));
		expect(played(fit, 'PU1').map((phrase) => show(fit, phrase))).toEqual([['0 C-4'], ['0 D-4', '4 H00']]);
	});

	it('follows a time signature that changes', () => {
		const meters = [
			{ beat: 0, numerator: 4, denominator: 4 },
			{ beat: 4, numerator: 2, denominator: 4 }
		];
		const fit = fitSong(songOf([[note(60, 0, 4), note(62, 4, 2), note(64, 6, 2)]], { meters }));
		expect(played(fit, 'PU1').map((phrase) => show(fit, phrase))).toEqual([
			['0 C-4'],
			['0 D-4', '8 H00'],
			['0 E-4', '8 H00']
		]);
	});
});

describe('commands', () => {
	const chords = { overlaps: { PU1: 'chord', PU2: 'top', WAV: 'lowest' } } as const;

	it('alternates two notes evenly, and ends the chord at the next single note', () => {
		const song = songOf([[note(60, 0), note(67, 0), note(62, 1), note(64, 2, 2)]]);
		expect(show(fitSong(song, chords))).toEqual(['0 C-4 C70', '4 D-4 C00', '8 E-4']);
	});

	it('leaves a note out of a chord when it is too far from the lowest', () => {
		const fit = fitSong(songOf([[note(48, 0, 4), note(63, 0, 4), note(64, 0, 4)]]), chords);
		expect(show(fit)).toEqual(['0 C-3 CF0']);
		expect(fit.counts.notesLeftOut).toBe(1);
	});

	it('ends a note that stops before the next one', () => {
		expect(show(fitSong(songOf([[note(60, 0, 0.5), note(62, 1, 3)]])))).toEqual(['0 C-4', '2 K00', '4 D-4']);
	});

	it('writes tempo changes from 40 BPM up to 295', () => {
		const tempos = [30, 40, 255, 256, 400].map((bpm, bar) => ({ beat: bar * 4, bpm: bar === 0 ? 100 : bpm }));
		const fit = fitSong(songOf([barNotes([60, 60, 60, 60, 60])], { tempos }));
		expect(fit.tempo).toBe(100);
		expect(played(fit, 'PU1').map((phrase) => show(fit, phrase))).toEqual([
			['0 C-4'],
			['0 C-4 T28'],
			['0 C-4 TFF'],
			['0 C-4 T00'],
			['0 C-4 T27']
		]);
	});

	it('starts at the tempo of the first chosen bar', () => {
		const tempos = [
			{ beat: 0, bpm: 100 },
			{ beat: 4, bpm: 140 }
		];
		const fit = fitSong(songOf([barNotes([60, 62])], { tempos }), { firstBar: 2 });
		expect(fit.tempo).toBe(140);
		expect(show(fit)).toEqual(['0 D-4']);
	});

	it('writes a tempo change on another channel when the first has a command, and counts one with no room', () => {
		const chord = [note(60, 0, 4), note(67, 0, 4), note(60, 4, 4), note(67, 4, 4)];
		const tempos = [
			{ beat: 0, bpm: 100 },
			{ beat: 4, bpm: 128 }
		];
		const withDrums = fitSong(songOf([chord, [drum(36, 4)]], { tempos }), chords);
		expect(show(withDrums, played(withDrums, 'NOI')[1])).toEqual(['0 18 T80']);
		expect(withDrums.counts.commandsLeftOut).toBe(0);
		expect(fitSong(songOf([chord], { tempos }), chords).counts.commandsLeftOut).toBe(1);
	});

	it('ends a note one row later when a tempo change is in the way', () => {
		const tempos = [
			{ beat: 0, bpm: 100 },
			{ beat: 1, bpm: 128 }
		];
		expect(show(fitSong(songOf([[note(60, 0), note(62, 2, 2)]], { tempos })))).toEqual([
			'0 C-4',
			'4 T80',
			'5 K00',
			'8 D-4'
		]);
	});
});

describe('the counts', () => {
	it('moves a note between two rows to the nearest one, and counts it', () => {
		const fit = fitSong(songOf([[note(60, 0), note(62, 1.1), note(64, 2, 2)]]), { rowsPerBeat: 4 });
		expect(show(fit)).toEqual(['0 C-4', '4 D-4', '8 E-4']);
		expect(fit.counts.notesMoved).toBe(1);
	});

	it('gives a note played just before a bar to that bar', () => {
		const fit = fitSong(songOf([[note(60, 0, 3.9), note(62, 3.98, 4)]]), { firstBar: 2, rowsPerBeat: 4 });
		expect(show(fit)).toEqual(['0 D-4']);
	});

	it('keeps a note that starts at the very end of the song', () => {
		const fit = fitSong(songOf([[note(60, 0, 3), note(62, 3.95, 0.05)]]), { rowsPerBeat: 4 });
		expect(show(fit)).toContain('F D-4');
		expect(fit.counts).toMatchObject({ notesLeftOut: 0, notesMoved: 1 });
	});

	it('counts the drums that lose their row to a louder one', () => {
		const fit = fitSong(songOf([[drum(36, 0), drum(42, 0)]]));
		expect(show(fit)).toEqual(['0 18']);
		expect(fit.counts).toMatchObject({ notesFitted: 1, notesLeftOut: 1 });
	});

	it('gives the count and the limit of a song that is too long', () => {
		// Each bar holds a different pair of notes, so no phrase repeats.
		const bars = Array.from({ length: 300 }, (_, bar) => bar);
		const notes = bars.flatMap((bar) => [
			note(40 + (bar % 20), bar * 4, 2),
			note(40 + Math.floor(bar / 20), bar * 4 + 2, 2)
		]);
		const { counts } = fitSong(songOf([notes]), { phrasesPerChain: 1 });
		expect(counts.phrases).toEqual({ count: bars.length, limit: 255 });
		expect(counts.chains).toEqual({ count: bars.length, limit: 128 });
		expect(counts.songRows).toBe(bars.length);
	});

	it('leaves out a note that a damaged file puts millions of beats in', () => {
		const { counts } = fitSong(songOf([[note(60, 0), note(62, 200_000_000)]]));
		expect(counts).toMatchObject({ notesFitted: 1, notesLeftOut: 1 });
	});

	it('gives an empty song when no track has a channel', () => {
		const fit = fitSong(songOf([barNotes([60])]), { trackChannels: [undefined] });
		expect(fit).toMatchObject({ phrases: [], chains: [], songRows: [], instruments: [] });
	});
});

describe('the bars of the song rows', () => {
	it('counts them from the first bar of the song, up to the last chosen one', () => {
		const fit = fitSong(EXAMPLE_SONG, { firstBar: 3, lastBar: 8 });
		expect(fit.bars).toEqual({ first: 3, last: 8 });
		expect(fit.barCount).toBe(16);
		expect(fit.songRowBars).toEqual([
			{ first: 3, last: 6 },
			{ first: 7, last: 8 }
		]);
	});

	it('repeats a bar that is longer than its song row', () => {
		const long = songOf([barNotes([60, 62])]);
		const fit = fitSong(long, { rowsPerBeat: 8, phrasesPerChain: 1 });
		expect(fit.songRowBars.map(({ first, last }) => [first, last])).toEqual([
			[1, 1],
			[1, 1],
			[2, 2],
			[2, 2]
		]);
	});
});
