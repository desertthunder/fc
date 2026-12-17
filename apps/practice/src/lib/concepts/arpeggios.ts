import type { TabNote, TabPlace } from '@fc/drills';
import { arpeggio, type Chord, diatonicChord, type ScalePosition } from '@fc/theory';
import type { FretDot } from '@fc/ui';
import { eighths, MAJOR_POSITIONS, positionTab, tabPlaces, upAndDown } from '../lessons/guitar-concepts';
import { FASTER_BPM, START_BPM } from '../lessons/guitar-playing';
import { SOURCES } from '../lessons/sources';
import type { ExampleStep, FretboardFigure } from '../lessons/types';
import type { Concept } from './types';

const G = 7;

/** Position 1 of G major, frets 2 to 5, on the E form of G. */
const POSITION = MAJOR_POSITIONS[0].position;

/** I, IV and V of G: G, C and D. */
export const ONE_FOUR_FIVE: readonly Chord[] = [0, 3, 4].map((degree) => diatonicChord(G, 'major', degree));
/** Each of them written as a symbol. */
const NAMES = ['G', 'C', 'D'];
const NUMERALS = ['I', 'IV', 'V'];

/** How each chord tone is written inside its dot, from the root up. */
const TONES = ['R', '3', '5'];

/** The position as dots: the chord's root as squares, its third and fifth filled and the other scale notes as outlines. */
export const arpeggioDots = (position: ScalePosition, chord: Chord): FretDot[] => {
	const tones = arpeggio(position, chord);
	return position.places.map(({ string, fret }) => {
		const tone = tones.find((place) => place.string === string && place.fret === fret)?.tone;
		if (tone === undefined) return { string, fret, role: 'scale' };
		return { string, fret, role: tone === 0 ? 'root' : 'tone', label: TONES[tone] };
	});
};

const arpeggioFigure = (index: number): FretboardFigure => {
	const chord = ONE_FOUR_FIVE[index];
	const name = NAMES[index];
	const tones = arpeggio(POSITION, chord);
	return {
		kind: 'fretboard',
		from: POSITION.lowest - 1,
		to: POSITION.highest + 1,
		dots: arpeggioDots(POSITION, chord),
		caption: `${name}, the ${NUMERALS[index]} of G, inside position 1. R, 3 and 5 are its notes; the outlines are the rest of the scale.`,
		description: `Position 1 of G major, frets ${POSITION.lowest} to ${POSITION.highest}. The ${tones.length} notes of ${name} in it are filled in, its roots as squares, and the other notes of the scale are outlines`
	};
};

/** The place in the position that sounds a MIDI note. Each note sits in the position once. */
const placeOf = (note: number): TabPlace => {
	const place = POSITION.places.find((one) => one.note === note);
	if (!place) throw new RangeError(`Note ${note} is not in position 1 of G major`);
	return tabPlaces({ ...POSITION, places: [place] })[0];
};

/** Each chord's root, third, fifth and root above it, one bar each, picked down on the beat. */
const ROOT_THIRD_FIFTH: TabNote[] = [...ONE_FOUR_FIVE, ONE_FOUR_FIVE[0]].flatMap((chord) => {
	const tones = arpeggio(POSITION, chord);
	const first = tones.findIndex((place) => place.tone === 0);
	return tabPlaces({ ...POSITION, places: tones.slice(first, first + 4) }).map((place): TabNote => ({
		...place,
		stroke: 'down'
	}));
});

/** Every note of each chord in the position, up and back down, two bars each. */
const THROUGH_THE_POSITION: TabNote[] = [...ONE_FOUR_FIVE, ONE_FOUR_FIVE[0]].flatMap((chord) =>
	eighths(upAndDown(tabPlaces({ ...POSITION, places: arpeggio(POSITION, chord) })))
);

/**
 * A line in eighths over G, C, D and G, one bar each. It steps through the scale and starts each bar on a note of
 * that bar's chord: G on G, G on C, A on D and B on G.
 */
export const LANDING_LINE: readonly (readonly number[])[] = [
	[55, 57, 59, 60, 62, 60, 59, 57],
	[55, 57, 59, 60, 64, 62, 60, 59],
	[57, 59, 60, 62, 66, 64, 62, 60],
	[59, 57, 55]
];

const LANDING: TabNote[] = eighths(LANDING_LINE.flat().map(placeOf));

/** The landing line moved up to C, over C, F, G and C, with the chord sounding under the first note of each bar. */
const C_LINE_CHORDS = [
	[48, 52, 55],
	[41, 45, 48],
	[43, 47, 50],
	[48, 52, 55]
];
const C_LINE: ExampleStep[] = LANDING_LINE.flatMap((bar, b) =>
	bar.map((note, i): ExampleStep => {
		const beats = b === LANDING_LINE.length - 1 && i === bar.length - 1 ? 3 : 0.5;
		return { beats, notes: i === 0 ? [...C_LINE_CHORDS[b], note + 5] : [note + 5] };
	})
);

export const arpeggios: Concept = {
	id: 'arpeggios',
	title: 'Arpeggios',
	aka: [],
	summary:
		'The notes of a chord one at a time, found inside a scale, and a line that lands on one when the chord changes.',
	tags: ['melody', 'chords'],
	buildsOn: ['pentatonic-scales', 'chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'An arpeggio plays the notes of a chord one after another instead of together. The name comes from the Italian for playing a harp. The notes can go up, come down or run over several octaves: C, E, G, C, E, G is an arpeggio of C major.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E' },
						{ midi: 67, name: 'G' },
						{ midi: 72, name: 'C', root: true }
					],
					caption: 'C, E and G: every other note of the C major scale. The squares are the root.',
					description: 'One octave from middle C with the notes of C major marked: C, E, G and the C above'
				},
				{
					kind: 'example',
					title: 'C major, then one note at a time',
					detail: 'The chord together, then its arpeggio up and back down',
					steps: [
						{ beats: 2, notes: [60, 64, 67] },
						...[60, 64, 67, 72, 67, 64].map((midi) => ({ beats: 1, notes: [midi] })),
						{ beats: 2, notes: [60] }
					]
				}
			]
		},
		{
			heading: 'Inside the scale',
			blocks: [
				{
					text: 'Every chord of a key is built from the notes of its scale, so each chord’s arpeggio is already inside that scale. Over a chord, its own notes are the chord tones. Every other note of the scale is a nonchord tone: over C, the D between C and E is one.',
					cites: [2]
				},
				{
					text: 'A line that steps from one chord tone to the next through the scale note between them uses that note as a passing tone. Most nonchord tones resolve to a chord tone, which is why the chord tones are the notes a line can rest on.',
					cites: [2, 3]
				}
			]
		},
		{
			heading: 'Landing on a chord note',
			blocks: [
				{
					text: 'When the chord changes, change arpeggio with it. A line sounds tied to the chords when the first note under each new chord is one of that chord’s notes. Between those landings it can step freely through the scale. A line built this way outlines the harmony even with no chord playing.',
					cites: [4]
				},
				{
					text: 'The example plays C, F, G and C, one bar each. Each bar starts on a note of its chord, C on C, C on F, D on G and E on C, and steps through the scale from there.'
				},
				{
					kind: 'example',
					title: 'A line over C, F, G and C',
					detail: 'Each bar starts on a note of its chord',
					steps: C_LINE
				}
			]
		}
	],
	parts: {
		guitar: {
			sections: [
				{
					blocks: [
						{
							text: 'On guitar an arpeggio sits inside a scale position. Keep the position’s fingers and play only the chord’s notes, wherever they fall. Staying in one position while the chords change is the point: the hand does not move, only the notes you pick from it.',
							cites: [4]
						},
						{
							text: 'These drills use position 1 of G major, frets 2 to 5, from [[major-scale]]. Like every major position it is a pentatonic position with two notes added, as in [[pentatonic-scales]]. It holds every note of G, C and D, the I, IV and V of G from [[chords-in-a-key]].'
						}
					]
				},
				{
					heading: 'G, C and D in one position',
					blocks: [
						{
							text: 'G’s notes run from G on string 6 to G on string 1, root to root. C and D start on whichever of their notes is lowest in the position, so their first note is not always the root.'
						},
						arpeggioFigure(0),
						arpeggioFigure(1),
						arpeggioFigure(2),
						{
							text: 'Start with each chord’s root and the three notes above it, one bar each. Then play every note of each chord in the position, up and back down, picking down and up in turn.'
						}
					]
				},
				{
					heading: 'A line that lands',
					blocks: [
						{
							text: 'The last drill is a line in eighths over G, C, D and G, one bar each. It starts each bar on a note of that bar’s chord: G on G, G on C, A on D and B on G. Say the chord name at each bar line, and hear the note you land on fit it.',
							cites: [4]
						}
					]
				}
			],
			drills: [
				positionTab(
					'arpeggios/root-third-fifth',
					'Root, third, fifth, root',
					'G, C, D and G, one bar each, every note picked down.',
					START_BPM,
					ROOT_THIRD_FIFTH
				),
				positionTab(
					'arpeggios/through-the-position',
					'Every chord note in the position',
					'G, C, D and G, two bars each: every note of the chord, up and back down.',
					START_BPM,
					THROUGH_THE_POSITION
				),
				positionTab(
					'arpeggios/landing-line',
					'A line that lands on G, C and D',
					'G, C, D and G, one bar each. The first note of each bar is a note of its chord.',
					START_BPM,
					LANDING
				),
				positionTab(
					'arpeggios/landing-line-faster',
					'A line that lands, faster',
					'The line again. Keep the landing note on the bar line.',
					FASTER_BPM,
					LANDING
				)
			]
		}
	},
	ear: [],
	sources: [SOURCES.arpeggio, SOURCES.nonchordTone, SOURCES.embellishingTones, SOURCES.arpeggiosWhyHow]
};
