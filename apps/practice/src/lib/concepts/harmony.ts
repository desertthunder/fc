import { CADENCE_EAR_DRILLS } from './ear-drills';
import {
	chordSymbol,
	diatonicChord,
	noteNames,
	type ProgressionName,
	romanNumeral,
	SCALES,
	type ScaleName
} from '@fc/theory';
import { SOURCES } from './sources';
import { bothHands, handsFigure } from './two-hands';
import { textCard, written } from './written';
import type { ExampleFigure, KeyboardFigure, LessonDrill } from './content';
import type { Concept } from './types';

const C = 0;
const D = 2;
const F = 5;
const G = 7;
const A = 9;

/** The lowest root a chord in these figures starts on: F below middle C. */
const LOWEST_ROOT = 53;

/** A chord of a key in root position, its root from F below middle C up to the E above it. */
const voiced = (key: number, scale: ScaleName, degree: number, seventh = false) => {
	const chord = diatonicChord(key, scale, degree, seventh);
	const names = noteNames(key, SCALES[scale].intervals);
	const root = LOWEST_ROOT + ((chord.root - LOWEST_ROOT + 120) % 12);
	return {
		midi: chord.intervals.map((interval) => root + interval),
		names: chord.pitchClasses.map((pc) => names[pc]),
		symbol: chordSymbol(chord, names),
		numeral: romanNumeral(chord, scale)
	};
};

/** One chord on a keyboard, its root a square. */
const chordFigure = (
	key: number,
	scale: ScaleName,
	degree: number,
	seventh: boolean,
	caption: string,
	description: string
): KeyboardFigure => {
	const { midi, names } = voiced(key, scale, degree, seventh);
	return {
		kind: 'keyboard',
		from: 48,
		to: 72,
		notes: midi.map((note, i) => ({ midi: note, name: names[i], ...(i === 0 ? { root: true } : {}) })),
		caption,
		description
	};
};

/** Chords of a key played in turn, two beats each. */
const played = (
	title: string,
	detail: string,
	key: number,
	scale: ScaleName,
	degrees: readonly number[],
	seventh = false
): ExampleFigure => ({
	kind: 'example',
	title,
	detail,
	steps: degrees.map((degree) => ({ beats: 2, notes: voiced(key, scale, degree, seventh).midi }))
});

/** The chord symbols of a key's degrees, such as "C, Am, F and G". */
const symbols = (key: number, scale: ScaleName, degrees: readonly number[], seventh = false) => {
	const names = degrees.map((degree) => voiced(key, scale, degree, seventh).symbol);
	return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
};

const progression = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	scale: ScaleName,
	name: ProgressionName,
	sevenths = false
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'progression', key, scale, progression: name, voicing: 'led', sevenths }
});

/** A drill that plays the chords on these degrees of a key in turn, one a bar. */
const degrees = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	order: readonly number[]
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm,
	settings: { type: 'chords', key, scale: 'major', order, voicing: 'led' }
});

const guitarProgression = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	key: number,
	name: ProgressionName
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'progression', key, scale: 'major', progression: name, sevenths: true, strum: 'onTheBeat' }
});

const NUMERALS = [0, 1, 2, 3, 4, 5, 6];
/** I vi IV V. */
const I_VI_IV_V = [0, 5, 3, 4];

export const romanNumerals: Concept = written({
	id: 'roman-numerals',
	title: 'Roman numerals',
	aka: ['Roman numeral analysis'],
	summary: 'Name each chord by the scale degree of its root, so a progression works in any key.',
	tags: ['harmony'],
	buildsOn: ['chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'A roman numeral names a chord by the step of the scale its root is on: I on the first note, V on the fifth. The letter names change from key to key, but the numerals do not, so a progression written in numerals can be played in any key.',
					cites: [1]
				},
				{
					text: 'The case of the numeral says the quality. Upper case is a major triad, lower case a minor triad. A small circle after lower case, as in vii°, is a diminished triad, and a plus after upper case, as in III+, is an augmented one.',
					cites: [1]
				},
				{
					text: 'A 7 after the numeral adds the seventh: V7, ii7, vii°7. A half-diminished seventh is written ø7, as in iiø7.',
					cites: [1]
				},
				chordFigure(
					C,
					'major',
					3,
					false,
					'IV in C major: F, A and C. Upper case, because the third above F is major.',
					'Two octaves of keys from the C below middle C, with F, A and C marked from the F below middle C. F, the root, is a square'
				)
			]
		},
		{
			heading: 'One progression, two keys',
			blocks: [
				{
					kind: 'table',
					caption: 'The seven triads of C major and G major, by numeral.',
					head: ['Numeral', 'In C', 'In G'],
					rows: NUMERALS.map((degree) => [
						voiced(C, 'major', degree).numeral,
						voiced(C, 'major', degree).symbol,
						voiced(G, 'major', degree).symbol
					])
				},
				{
					text: `I vi IV V is ${symbols(C, 'major', I_VI_IV_V)} in C, and ${symbols(G, 'major', I_VI_IV_V)} in G. Every chord moves up by the same distance, so the progression sounds the same, only higher.`
				},
				played('I vi IV V in C', 'Two beats a chord', C, 'major', I_VI_IV_V),
				played('I vi IV V in G', 'The same numerals, five half steps higher', G, 'major', I_VI_IV_V)
			]
		},
		{
			heading: 'Minor keys',
			blocks: [
				{
					text: 'In a minor key the home chord is minor, so it is i. In A minor the chords up the scale are i, ii°, III, iv, v, VI and VII. A minor key often raises its seventh note, which makes v major: V.',
					cites: [1]
				}
			]
		}
	],
	cards: [
		textCard(
			'any-key',
			'Why write a progression in roman numerals and not letter names?',
			'Numerals name each chord by the scale degree of its root, so the same numerals work in any key.'
		),
		textCard(
			'case',
			'What does the case of a numeral tell you?',
			'Upper case is a major triad and lower case a minor one. A circle, as in vii°, marks diminished, and a plus, as in III+, augmented.'
		),
		textCard(
			'minor-home',
			'Why is the home chord of a minor key written i?',
			'It is a minor chord, and lower case means minor.'
		),
		textCard(
			'half-diminished',
			'What does ø7 mean, as in iiø7?',
			'A half-diminished seventh chord: a diminished triad with a minor seventh on top.'
		)
	],
	sources: [SOURCES.romanNumerals],
	drills: [
		progression(
			'roman-numerals/c-i-vi-iv-v',
			'I vi IV V in C',
			'Say each numeral as you land on it.',
			72,
			C,
			'major',
			'1645'
		),
		progression(
			'roman-numerals/g-i-vi-iv-v',
			'I vi IV V in G',
			'The same numerals in G. Only the letter names change.',
			72,
			G,
			'major',
			'1645'
		),
		progression(
			'roman-numerals/f-i-v-vi-iv',
			'I V vi IV in F',
			'Find each chord from the numeral, not from the name.',
			72,
			F,
			'major',
			'1564'
		),
		progression(
			'roman-numerals/a-minor-i-v-vi-iv',
			'i v VI iv in A minor',
			'The same degrees as the last drill, in a minor key. Lower case is minor.',
			72,
			A,
			'minor',
			'1564'
		)
	]
});

/** I IV V I: tonic, subdominant, dominant, tonic. */
const T_S_D_T = [0, 3, 4, 0];
/** I ii V I: ii takes the place of IV. */
const T_II_D_T = [0, 1, 4, 0];

export const harmonicFunction: Concept = written({
	id: 'harmonic-function',
	title: 'Harmonic function',
	aka: ['Tonic, subdominant and dominant', 'Functional harmony'],
	summary: 'Tonic rests, subdominant moves away, dominant pulls back home.',
	tags: ['harmony'],
	buildsOn: ['roman-numerals'],
	sections: [
		{
			blocks: [
				{
					text: 'Each chord in a key has a job. There are three. Tonic is home and sounds at rest. Dominant is the least stable and wants to go home. Subdominant sits between them and most often sets up the dominant.',
					cites: [1]
				},
				{
					text: 'I is the tonic. IV and ii are subdominant, and they signal that a dominant is coming. V and vii° are dominant. vi can stand in for the tonic.',
					cites: [1, 2]
				},
				chordFigure(
					C,
					'major',
					4,
					true,
					'V7 in C: G, B, D and F. B wants to rise to C, and F wants to fall to E.',
					'Two octaves of keys from the C below middle C, with G, B, D and F marked from the G below middle C. G, the root, is a square'
				)
			]
		},
		{
			heading: 'Rest, move, pull, rest',
			blocks: [
				{
					text: 'The plainest progression walks through all three jobs and back: I IV V I. Listen for the pull on V. It is the chord you least want to stop on.'
				},
				played('I IV V I in C', 'Tonic, subdominant, dominant, tonic', C, 'major', T_S_D_T),
				{
					text: 'Swap IV for ii and the job is the same. I ii V I moves the same way, only with a minor chord in the middle.',
					cites: [1]
				},
				played('I ii V I in C', 'ii does the job of IV', C, 'major', T_II_D_T)
			]
		}
	],
	cards: [
		textCard(
			'three-jobs',
			'What are the three jobs a chord can have in a key?',
			'Tonic is home and sounds at rest. Dominant is the least stable and wants to go home. Subdominant sits between them and most often sets up the dominant.'
		),
		textCard(
			'subdominant',
			'Which chords are subdominant in a major key?',
			'IV and ii. They signal that a dominant is coming.'
		),
		textCard(
			'dominant',
			'Which chords are dominant in a major key?',
			'V and vii°. They are the chords you least want to stop on.'
		),
		textCard('stand-in', 'Which chord can stand in for the tonic?', 'vi.')
	],
	sources: [SOURCES.introToHarmony, SOURCES.harmonicFunction],
	drills: [
		progression(
			'harmonic-function/c-i-iv-v-i',
			'I IV V I in C',
			'Rest, move, pull, rest. Hold the V a little and feel it pull.',
			72,
			C,
			'major',
			'1451'
		),
		progression('harmonic-function/f-i-iv-v-i', 'I IV V I in F', 'The same jobs in a new key.', 72, F, 'major', '1451'),
		degrees(
			'harmonic-function/c-i-ii-v-i',
			'I ii V I in C',
			'ii in the place of IV. Notice it does the same job.',
			72,
			C,
			T_II_D_T
		)
	]
});

/** The phrase every cadence below starts with: I vi ii. */
const PHRASE = [0, 5, 1];
/** Each cadence's two last chords. */
const ENDINGS = { authentic: [4, 0], plagal: [3, 0], half: [3, 4], deceptive: [4, 5] } as const;
const ended = (ending: keyof typeof ENDINGS) => [...PHRASE, ...ENDINGS[ending]];

export const cadences: Concept = written({
	id: 'cadences',
	title: 'Cadences',
	aka: ['Phrase endings'],
	summary: 'Four ways to end a phrase: authentic, plagal, half and deceptive.',
	tags: ['harmony'],
	buildsOn: ['harmonic-function'],
	sections: [
		{
			blocks: [
				{
					text: 'A cadence is the way a phrase ends: the last two chords. Some sound finished, and some ask for more.',
					cites: [1, 2]
				},
				{ text: 'An authentic cadence goes V to I. It is the strongest ending, the full stop.', cites: [1, 2] },
				{ text: 'A plagal cadence goes IV to I, the Amen at the end of a hymn. It is softer than V to I.', cites: [2] },
				{
					text: 'A half cadence ends on V, whatever comes before it. It sounds unfinished, like a comma, and calls for the next phrase.',
					cites: [1, 2]
				},
				{
					text: 'A deceptive cadence goes V to something other than I, most often vi. You expect home and get a minor chord instead.',
					cites: [2]
				},
				chordFigure(
					C,
					'major',
					5,
					false,
					'vi in C: A, C and E. A deceptive cadence lands here in place of C.',
					'Two octaves of keys from the C below middle C, with A, C and E marked from the A below middle C. A, the root, is a square'
				)
			]
		},
		{
			heading: 'One phrase, four endings',
			blocks: [
				{
					text: `Each example plays the same start, I vi ii (${symbols(C, 'major', PHRASE)} in C), then one ending. Only the last two chords change.`
				},
				played('Authentic', 'I vi ii, then V I', C, 'major', ended('authentic')),
				played('Plagal', 'I vi ii, then IV I', C, 'major', ended('plagal')),
				played('Half', 'I vi ii, then IV V', C, 'major', ended('half')),
				played('Deceptive', 'I vi ii, then V vi', C, 'major', ended('deceptive'))
			]
		}
	],
	cards: [
		textCard(
			'deceptive',
			'What makes a cadence deceptive?',
			'It goes V to something other than I, most often vi. You expect home and get a minor chord instead.'
		),
		textCard(
			'half',
			'Which cadence sounds unfinished, and why?',
			'The half cadence. It ends on V, like a comma, and calls for the next phrase.'
		),
		textCard(
			'plagal',
			'What is a plagal cadence?',
			'IV to I, the Amen at the end of a hymn. It is softer than V to I.'
		),
		textCard('authentic', 'Which cadence is the strongest ending?', 'The authentic cadence, V to I: the full stop.')
	],
	sources: [SOURCES.introToHarmony, SOURCES.cadence],
	drills: [
		...CADENCE_EAR_DRILLS,
		degrees(
			'cadences/authentic',
			'Authentic cadence in C',
			'I vi ii, then V to I. The full stop.',
			72,
			C,
			ended('authentic')
		),
		degrees('cadences/plagal', 'Plagal cadence in C', 'I vi ii, then IV to I. The Amen.', 72, C, ended('plagal')),
		degrees(
			'cadences/half',
			'Half cadence in C',
			'I vi ii, then IV to V. Stop on V and hear it wait.',
			72,
			C,
			ended('half')
		),
		degrees(
			'cadences/deceptive',
			'Deceptive cadence in C',
			'I vi ii, then V to vi. Expect C, play Am.',
			72,
			C,
			ended('deceptive')
		)
	]
});

/** ii V I as degrees. */
const II_V_I = [1, 4, 0];

export const iiVI: Concept = written({
	id: 'ii-v-i',
	title: 'ii V I',
	aka: ['Two-five-one'],
	summary: 'Three chords a fifth apart that lead home, in major and minor, with sevenths.',
	tags: ['harmony'],
	buildsOn: ['harmonic-function', 'seventh-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'ii V I is subdominant, dominant, tonic in three chords. Each root is a fifth above the next one, so the bass falls by fifths: D, G, C in C major. It is very common in jazz, and it leads strongly to its I.',
					cites: [1, 2]
				},
				{
					text: 'With sevenths, the qualities in major are minor seventh, dominant seventh and major seventh: Dm7, G7 and Cmaj7 in C.',
					cites: [1, 2]
				},
				chordFigure(
					C,
					'major',
					1,
					true,
					'ii7 in C: D, F, A and C.',
					'Two octaves of keys from the C below middle C, with D, F, A and C marked from the D above middle C. D, the root, is a square'
				),
				played('ii7 V7 Imaj7 in C', 'Dm7, G7, Cmaj7', C, 'major', II_V_I, true)
			]
		},
		{
			heading: 'In minor',
			blocks: [
				{
					text: 'In a minor key the ii is half-diminished, iiø7, and V stays a dominant seventh: Bø7, E7 and Am7 in A minor. V is major in both modes.',
					cites: [1, 2]
				},
				{
					kind: 'example',
					title: 'iiø7 V7 i7 in A minor',
					detail: 'Bø7, E7, Am7',
					steps: [
						{ beats: 2, notes: [59, 62, 65, 69] },
						{ beats: 2, notes: [64, 68, 71, 74] },
						{ beats: 2, notes: [57, 60, 64, 67] }
					]
				},
				{ text: 'See it in any key on the Progressions page: [[progressions?key=C&scale=major&progression=251]].' }
			]
		}
	],
	guitar: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'Both drills strum each chord once a beat. Dm7, G7 and Cmaj7 in C, then Em7, A7 and Dmaj7 in D. Watch for the note that stays put from one chord to the next.'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'In the last drill the left hand plays each root, D, G and C, while the right hand keeps the chords close together. The roots fall a fifth each time, which is the sound of ii V I.'
				},
				handsFigure(
					36,
					60,
					[
						[38, 'D', 'L'],
						[50, 'D', 'R'],
						[53, 'F', 'R'],
						[57, 'A', 'R'],
						[60, 'C', 'R']
					],
					'Dm7 over its root: D in the left hand, D, F, A and C in the right.',
					'Two octaves of keys from the C two octaves below middle C. The left hand has the low D, and the right hand D, F, A and C an octave above'
				)
			]
		}
	],
	cards: [
		textCard('falling-fifths', 'How does the bass move in ii V I?', 'It falls by fifths: D, G, C in C major.'),
		textCard(
			'major-sevenths',
			'With sevenths, what kind of chord is each of ii, V and I in major?',
			'A minor seventh, a dominant seventh and a major seventh: Dm7, G7 and Cmaj7 in C.'
		),
		textCard(
			'minor',
			'What changes in ii V i in a minor key?',
			'ii is half-diminished, iiø7. V stays a dominant seventh: Bø7, E7 and Am7 in A minor.'
		)
	],
	sources: [SOURCES.iiVIOpen, SOURCES.iiVI],
	drills: [
		progression(
			'ii-v-i/c-major',
			'ii V I in C, with sevenths',
			'Dm7, G7, Cmaj7, and Cmaj7 again. Keep the common notes held.',
			72,
			C,
			'major',
			'251',
			true
		),
		{
			id: 'ii-v-i/a-minor',
			title: 'ii V i in A minor, with sevenths',
			note: 'Bø7, E7, Am7, and Am7 again. Only V has G♯.',
			instrument: 'keys',
			bpm: 72,
			settings: {
				type: 'changes',
				instrument: 'keys',
				chords: ['Bm7b5', 'E7', 'Am7', 'Am7'].map((chord) => ({ chord }))
			}
		},
		bothHands(progression('', '', '', 60, C, 'major', '251', true), {
			id: 'ii-v-i/c-major-over-roots',
			title: 'ii V I in C, over roots',
			note: 'D, G and C in the left hand, Dm7, G7 and Cmaj7 in the right. Keep the common notes held.',
			left: 'roots'
		}),
		guitarProgression('ii-v-i/c-major-guitar', 'ii V I in C', 'Dm7, G7, Cmaj7. One strum on each beat.', 72, C, '251'),
		guitarProgression(
			'ii-v-i/d-major-guitar',
			'ii V I in D',
			'Em7, A7, Dmaj7. The same three shapes, moved up.',
			72,
			D,
			'251'
		)
	]
});
