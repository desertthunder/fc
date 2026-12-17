import type { TabNote, TabPlace } from '@fc/drills';
import {
	arpeggio,
	type ArpeggioPlace,
	diatonicChord,
	NOTE_NAMES_SHARP,
	pitchClass,
	type PositionPlace
} from '@fc/theory';
import type { FretDot } from '@fc/ui';
import { eighths, MAJOR_POSITIONS, placeList, upAndDown } from './guitar-concepts';
import { FASTER_BPM, START_BPM, tab } from './guitar-playing';
import { SOURCES } from './sources';
import { textCard, writtenCards } from './written';
import type { ExampleStep, FretboardFigure } from './content';
import type { Concept } from './types';

const G = 7;

/** Position 1 of G major, frets 2 to 5, on the E form of G. */
const POSITION = MAJOR_POSITIONS[0].position;

/** The position's notes from lowest to highest, F♯ on string 6 first. */
export const POSITION_LINE: readonly PositionPlace[] = [...POSITION.places].sort((a, b) => a.note - b.note);

/** The three chords the part plays, by the degree of G major each is built on. */
export const CHORDS = [
	{ name: 'G', numeral: 'I', degree: 0 },
	{ name: 'C', numeral: 'IV', degree: 3 },
	{ name: 'D', numeral: 'V', degree: 4 }
] as const;

/** A chord's notes inside the position, lowest first. */
export const chordInPosition = (degree: number): ArpeggioPlace[] =>
	arpeggio(POSITION, diatonicChord(G, 'major', degree)).toSorted((a, b) => a.note - b.note);

const TONE_LABELS = ['R', '3', '5'];

const tabPlace = ({ string, fret }: { string: number; fret: number }): TabPlace => ({ string: 6 - string, fret });

/** The position with one chord's notes marked: its root as squares, its 3rd and 5th filled, the rest outlined. */
const arpeggioFigure = ({ name, numeral, degree }: (typeof CHORDS)[number]): FretboardFigure => {
	const tones = chordInPosition(degree);
	const dots: FretDot[] = POSITION.places.map((place) => {
		const tone = tones.find((one) => one.string === place.string && one.fret === place.fret)?.tone;
		return {
			string: place.string,
			fret: place.fret,
			role: tone === undefined ? 'scale' : tone === 0 ? 'root' : 'tone',
			label: tone === undefined ? NOTE_NAMES_SHARP[pitchClass(place.note)] : TONE_LABELS[tone]
		};
	});
	return {
		kind: 'fretboard',
		from: POSITION.lowest - 1,
		to: POSITION.highest + 1,
		dots,
		caption: `${name}, the ${numeral} chord, inside position 1 of G major. R is the root, 3 the third and 5 the fifth.`,
		description: `Position 1 of G major, frets ${POSITION.lowest} to ${POSITION.highest}. The ${name} chord's notes are marked: the root ${name} on ${placeList(
			tones.filter((place) => place.tone === 0)
		)}, the third and the fifth on ${placeList(tones.filter((place) => place.tone !== 0))}. The other scale notes are outlined`
	};
};

/** A chord's notes from its lowest root up through the position and back down, as many as fill one bar of eighths. */
const barFromRoot = (degree: number): TabPlace[] => {
	const tones = chordInPosition(degree);
	const fromRoot = tones.slice(tones.findIndex((place) => place.tone === 0));
	return upAndDown(fromRoot).slice(0, 8).map(tabPlace);
};

/** A chord's notes from its lowest root to its highest, which for G is two octaves. */
const rootToRootLine = (degree: number): TabPlace[] => {
	const tones = chordInPosition(degree);
	const roots = tones.flatMap((place, i) => (place.tone === 0 ? [i] : []));
	return tones.slice(roots[0], roots.at(-1)! + 1).map(tabPlace);
};

/** I, IV, V and I, one bar each, every bar its chord's arpeggio from the root. */
const I_IV_V = [0, 3, 4, 0].flatMap(barFromRoot);

/**
 * A scale line in eighths over G, C, D and G, as indexes into the position's notes. Each bar starts on a note of its
 * chord, and the note before it is one scale step away: G, C, D and G land on beat 1 of bars 1 to 4.
 */
export const LANDING = [
	[8, 7, 6, 5, 4, 3, 2, 3],
	[4, 5, 6, 7, 8, 9, 10, 11],
	[12, 11, 10, 9, 8, 7, 6, 7],
	[8]
] as const;

/** The landing line on the neck, the last note held for its whole bar. */
const LANDING_TAB: TabNote[] = eighths(LANDING.flat().map((index) => tabPlace(POSITION_LINE[index])));

/** C major from B3 up, so the landing line's indexes give the same steps in C as on the neck in G. */
const C_LINE = [59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79];

const eighthSteps = (notes: readonly number[]): ExampleStep[] =>
	notes.map((note, i) => ({ beats: i === notes.length - 1 ? 1 : 0.5, notes: [note] }));

export const arpeggios: Concept = {
	id: 'arpeggios',
	title: 'Arpeggios',
	aka: ['Broken chords'],
	summary: 'The notes of a chord one at a time, found inside a scale, and landing on one when the chord changes.',
	tags: ['melody', 'chords'],
	buildsOn: ['pentatonic-scales', 'chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'An arpeggio sounds the notes of a chord one after another, rising or falling, instead of all at once. The C major arpeggio is C, E and G, and it still sounds like C major.',
					cites: [1]
				},
				{
					text: 'Every chord of a key is built from the key’s scale, so its arpeggio is a few notes picked out of that scale. In C major the I chord is C, E and G, IV is F, A and C, and V is G, B and D. [[chords-in-a-key]] has all seven.'
				},
				{
					kind: 'example',
					title: 'C, F and G arpeggios',
					detail: 'I, IV and V of C major, each up from its root',
					steps: eighthSteps([60, 64, 67, 72, 65, 69, 72, 77, 67, 71, 74, 79, 72])
				}
			]
		},
		{
			heading: 'Landing on a chord note',
			blocks: [
				{
					text: 'The notes of a chord are its chord tones. Any other note heard over it is a nonchord tone. A passing tone is one kind: it leaves a chord tone by step and carries on in the same direction to the next one.',
					cites: [2]
				},
				{
					text: 'A line sounds tied to its chords when it lands on a chord tone as each new chord starts and walks there by step. Between those landings it can use any note of the scale. The example runs over C, F, G and C, a bar each, and lands on C, F, G and C.'
				},
				{
					kind: 'example',
					title: 'A line over C, F, G and C',
					detail: 'Eighth notes by step, a chord tone on the first beat of each bar',
					steps: eighthSteps(LANDING.flat().map((index) => C_LINE[index]))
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
							text: 'On the neck an arpeggio is found inside a scale position, so the fingers stay where they are. The figures use position 1 of G major from [[major-scale]], frets 2 to 5. Each one marks a chord’s root, third and fifth, and leaves the rest of the scale outlined.'
						},
						arpeggioFigure(CHORDS[0]),
						{
							text: 'G’s notes take the E form of G at fret 3, the barre shape, plus the B on string 5. C and D, the IV and V chords, sit in the same frets: the position holds every note of all three.'
						},
						arpeggioFigure(CHORDS[1]),
						arpeggioFigure(CHORDS[2])
					]
				},
				{
					heading: 'Drills',
					blocks: [
						{
							text: 'Start with the G arpeggio alone, picked down and up in turn. Then play G, C, D and G, one bar each, each up from its root. The last drill is a scale line that lands on G, C, D and G as each bar starts: say the chord name to yourself on beat 1.'
						}
					]
				}
			],
			drills: [
				tab(
					'arpeggios/g',
					'G arpeggio in position 1',
					'From G on string 6 at fret 3 up to G on string 1 and back down. Only G, B and D.',
					START_BPM,
					eighths(upAndDown(rootToRootLine(0)))
				),
				tab(
					'arpeggios/i-iv-v',
					'G, C and D arpeggios',
					'One bar each of G, C, D and G, each from its root. The hand stays in frets 2 to 5.',
					START_BPM,
					eighths(I_IV_V)
				),
				tab(
					'arpeggios/landing',
					'Land on the chord',
					'A scale line over G, C, D and G. Beat 1 of each bar is G, then C, then D, then G.',
					START_BPM,
					LANDING_TAB
				),
				tab(
					'arpeggios/i-iv-v-faster',
					'G, C and D arpeggios, faster',
					'The second drill again.',
					FASTER_BPM,
					eighths(I_IV_V)
				)
			]
		}
	},
	ear: [],
	cards: writtenCards('arpeggios', [
		textCard(
			'what',
			'What is an arpeggio?',
			'The notes of a chord played one after another, rising or falling, instead of all at once.'
		),
		textCard(
			'in-the-scale',
			'Where do the notes of an arpeggio in a key come from?',
			'From the key’s scale. Each chord of the key is built from it, so its arpeggio is a few notes of the scale.'
		),
		textCard(
			'landing',
			'How does a line sound tied to its chords?',
			'It lands on a chord tone as each new chord starts, and walks there by step. Between landings it can use any note of the scale.'
		),
		{
			slug: 'g-position',
			instrument: 'guitar',
			front: [{ text: 'Which chord shape holds the G arpeggio in position 1 of G major?' }],
			back: [{ text: 'The E form of G at fret 3, the barre shape, plus the B on string 5.' }, arpeggioFigure(CHORDS[0])]
		}
	]),
	sources: [SOURCES.arpeggio, SOURCES.nonchordTone]
};
