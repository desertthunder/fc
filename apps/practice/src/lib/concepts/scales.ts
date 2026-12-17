import { MINOR_EAR_DRILLS } from './ear-drills';
import { pitchClass, scalePositions, TUNINGS } from '@fc/theory';
import {
	eachPosition,
	eighths,
	MAJOR_POSITIONS,
	markedDots,
	MINOR_POSITIONS,
	minorPositionDots,
	PENTATONIC_CLIMB,
	PENTATONIC_POSITIONS,
	placeList,
	placesOfNote,
	positionDots,
	positionFigure,
	positionTab,
	RELATIVE_POSITIONS,
	relativeMajorDots,
	rootToRoot,
	samePlace,
	tabPlaces,
	thirds,
	upAndDown
} from './guitar-concepts';
import {
	FASTER_BPM,
	PENTATONIC_DOTS,
	PENTATONIC_PAIRS,
	PENTATONIC_THREES,
	PENTATONIC_UP_AND_DOWN,
	START_BPM,
	tab
} from './guitar-playing';
import { scale } from './melody-and-scales';
import { bothHands, handsFigure } from './two-hands';
import { SOURCES } from './sources';
import type { Concept } from './types';
import { textCard, writtenCards } from './written';

const C = 0;
const F = 5;
const G = 7;
const A = 9;
const E = 4;

const FIRST_THREE_MAJOR = eachPosition(MAJOR_POSITIONS.slice(0, 3));

export const majorScale: Concept = {
	id: 'major-scale',
	title: 'Major scale',
	aka: ['Ionian'],
	summary: 'One pattern of whole and half steps, played four ways, and its five positions on the neck.',
	tags: ['scales'],
	buildsOn: ['intervals'],
	sections: [
		{
			blocks: [
				{
					text: 'A major scale is seven notes a fixed distance apart: whole, whole, half, whole, whole, whole, half. Start that pattern on any note and you get the major scale of that note. On C it needs no sharps or flats, which is why C major comes first.',
					cites: [1]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 62, name: 'D' },
						{ midi: 64, name: 'E' },
						{ midi: 65, name: 'F' },
						{ midi: 67, name: 'G' },
						{ midi: 69, name: 'A' },
						{ midi: 71, name: 'B' },
						{ midi: 72, name: 'C', root: true }
					],
					caption: 'C major: whole, whole, half, whole, whole, whole, half. The squares are the root.',
					description: 'One octave of keys from middle C, with the seven white keys of C major marked'
				},
				{
					kind: 'example',
					title: 'C major',
					detail: 'Up one octave from middle C and back down',
					steps: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62]
						.map((midi) => ({ beats: 1, notes: [midi] }))
						.concat({ beats: 2, notes: [60] })
				},
				{ text: 'Each note has a number, its scale degree, counted up from the first.', cites: [1] }
			]
		},
		{
			heading: 'Why patterns',
			blocks: [
				{
					text: 'Running a scale straight up and down teaches your hand the notes in one order only. Playing it in thirds, where every note is followed by the one two steps above, breaks that order. It is the quickest test of whether you know the scale or only its shape.'
				}
			]
		}
	],
	parts: {
		keys: {
			sections: [
				{
					blocks: [
						{
							text: 'The drills print the degree under every note, because the numbers stay the same in every key while the note names change.',
							cites: [1]
						},
						{
							text: 'In the last three drills the left hand plays the same scale an octave lower, note for note. The hands change fingers at different places: going up from C, the right thumb tucks under after E, and the left third finger crosses over after G.'
						},
						handsFigure(
							48,
							72,
							[
								[48, 'C', 'L'],
								[60, 'C', 'R']
							],
							'C major, hands together: both hands start on C, an octave apart.',
							'Two octaves of keys from the C below middle C. The left hand starts on the low C and the right hand on middle C'
						)
					]
				}
			],
			drills: [
				scale(
					'major-scale/c-one-octave',
					'C major, one octave',
					'Even notes, one per beat. Say the degree numbers as you go.',
					72,
					C,
					'major',
					'upDown1'
				),
				scale(
					'major-scale/c-two-octaves',
					'C major, two octaves',
					'Keep the tempo through the turn at the top.',
					80,
					C,
					'major',
					'upDown2'
				),
				scale(
					'major-scale/c-thirds',
					'C major in thirds',
					'Up a third, back a step, all the way up and down.',
					66,
					C,
					'major',
					'thirds'
				),
				scale(
					'major-scale/g-one-octave',
					'G major, one octave',
					'The same pattern from G. It needs one black key, F sharp, to keep the last half step.',
					72,
					G,
					'major',
					'upDown1'
				),
				...(
					[
						[C, 'c', 'C', 'Both hands play the same notes an octave apart. Keep them landing exactly together.'],
						[G, 'g', 'G', 'Each hand plays one F sharp. Keep it as even as the white keys around it.'],
						[
							F,
							'f',
							'F',
							'Each hand plays one B flat. In the right hand the thumb tucks under after B flat, not after A.'
						]
					] as const
				).map(([key, id, name, note]) =>
					bothHands(scale('', '', '', 60, key, 'major', 'upDown1'), {
						id: `major-scale/${id}-hands-together`,
						title: `${name} major, hands together`,
						note,
						left: 'together',
						octave: 1
					})
				)
			]
		},
		guitar: {
			sections: [
				{
					blocks: [
						{
							text: 'The major scale fills five places on the neck. Each position holds one form of the major chord, and the other notes of the scale sit around it.',
							cites: [2]
						},
						{
							text: 'From G the scale is G, A, B, C, D, E and F♯. Leave out C and F♯, the 4th and the 7th, and what is left is G major pentatonic: G, A, B, D and E. So each major position is a [[pentatonic-scales]] position with two notes added.',
							cites: [1, 4]
						},
						{
							text: 'These positions have two or three notes on each string and span four or five frets. There are other ways to finger the scale, such as three notes on every string. These drills keep to the five positions, so the chord forms stay in view.',
							cites: [3]
						}
					]
				},
				{
					heading: 'The five positions of G major',
					blocks: [
						{
							text: 'A position does not start on G. It starts on the lowest note of the scale on string 6 inside the position. Position 1 starts on F♯ at fret 2, one fret below the root.',
							cites: [3]
						},
						{
							text: 'Position 1 sits on the E form of G: the E shape barred at fret 3. Position 2 sits on the D form, with its root on string 4 at fret 5.'
						},
						positionFigure(MAJOR_POSITIONS[0], 0, G, 'G'),
						positionFigure(MAJOR_POSITIONS[1], 1, G, 'G'),
						{
							text: 'Position 3 sits on the C form, with its root on string 5 at fret 10. Position 4 sits on the A form, barred at fret 10.'
						},
						positionFigure(MAJOR_POSITIONS[2], 2, G, 'G'),
						positionFigure(MAJOR_POSITIONS[3], 3, G, 'G'),
						{
							text: 'Position 5 sits on the G form: the open G chord, twelve frets higher. Past it, position 1 starts again at fret 14.'
						},
						positionFigure(MAJOR_POSITIONS[4], 4, G, 'G'),
						{
							text: 'Use one finger for each fret, starting with finger 1 on the lowest fret. Where a position spans five frets, finger 1 or finger 4 reaches one fret further.',
							cites: [3]
						},
						{
							text: 'Neighboring positions overlap, as the pentatonic positions do, so one position leads into the next.',
							cites: [3]
						}
					]
				},
				{
					heading: 'Steps and thirds',
					blocks: [
						{
							text: 'In steps, play a position from its lowest note to its highest and back down, every note in turn.'
						},
						{
							text: 'In thirds, skip one note each time: F♯ A, G B, A C, and on up. Each pair is a third. The thirds drill goes up position 1, down position 2, up position 3 and so on, so the hand only moves up the neck.'
						},
						{
							text: 'Pick down and up in turn. Every note gets its own pick stroke, even where two notes in a row are on the same string.'
						}
					]
				}
			],
			drills: [
				positionTab(
					'major-scale-positions/steps-positions-1-to-3',
					'In steps, positions 1 to 3',
					'Each position up and down. Find its G chord form before you start it.',
					START_BPM,
					FIRST_THREE_MAJOR
				),
				positionTab(
					'major-scale-positions/steps-positions-4-and-5',
					'In steps, positions 4 and 5',
					'Position 4 on the A form at fret 10, then position 5 on the G form from fret 12.',
					START_BPM,
					eachPosition(MAJOR_POSITIONS.slice(3))
				),
				positionTab(
					'major-scale-positions/thirds',
					'In thirds, all five positions',
					'Up position 1, down position 2, and on up the neck. Each pair skips one note.',
					START_BPM,
					MAJOR_POSITIONS.flatMap(({ position }, i) => eighths(thirds(position, i % 2 === 1)))
				),
				positionTab(
					'major-scale-positions/steps-positions-1-to-3-faster',
					'In steps, positions 1 to 3, faster',
					'The first drill again. Keep each finger over its fret.',
					FASTER_BPM,
					FIRST_THREE_MAJOR
				)
			]
		}
	},
	ear: [],
	cards: writtenCards('major-scale', [
		textCard(
			'steps',
			'What is the pattern of steps in a major scale?',
			'Whole, whole, half, whole, whole, whole, half.'
		),
		textCard('c-first', 'Why does C major come first?', 'Started on C, the pattern of steps needs no sharps or flats.'),
		textCard(
			'thirds',
			'Why play a scale in thirds?',
			'Running it straight up and down teaches your hand one order only. Thirds break that order, so they test whether you know the scale or only its shape.'
		),
		textCard(
			'pentatonic-inside',
			'Which two notes turn the major pentatonic into the major scale?',
			'The 4th and the 7th. In G they are C and F♯.'
		)
	]),
	sources: [SOURCES.majorScales, SOURCES.cagedScales, SOURCES.majorScalePatterns, SOURCES.pentatonicScale]
};

const MINOR_FIRST = MINOR_POSITIONS[0];
const PENTATONIC_THEN_MINOR = [
	...eighths(upAndDown(tabPlaces(PENTATONIC_POSITIONS[0].position))),
	...eighths(upAndDown(tabPlaces(MINOR_FIRST)))
];

export const naturalMinor: Concept = {
	id: 'natural-minor',
	title: 'Natural minor and relative minor',
	aka: ['Aeolian'],
	summary: 'The minor scale a key signature means, and the major scale that shares its notes.',
	tags: ['scales'],
	buildsOn: ['major-scale'],
	sections: [
		{
			blocks: [
				{
					text: 'What makes a scale minor is its third note, which sits a half step lower than in the major scale of the same name. Past that there are three versions, and they differ only in the sixth and seventh notes.',
					cites: [1]
				},
				{
					text: 'Natural minor is the plain one, and it is what a key signature means when a piece is "in A minor". A natural minor is A, B, C, D, E, F and G. Up from A it goes whole, half, whole, whole, half, whole, whole.',
					cites: [1]
				}
			]
		},
		{
			heading: 'The relative minor',
			blocks: [
				{
					text: 'A natural minor has the same seven notes as C major. Two keys that share every note are relative keys: A minor is the relative minor of C major, and C major the relative major of A minor.',
					cites: [1, 2]
				},
				{
					text: 'The relative minor starts on the 6th degree of the major scale, three half steps below its root.',
					cites: [1, 2]
				}
			]
		}
	],
	parts: {
		keys: {
			sections: [
				{
					blocks: [
						{
							text: 'The last drill adds the left hand an octave lower, playing the same A minor scale note for note. Both hands start on A and land together on every beat.'
						},
						handsFigure(
							45,
							69,
							[
								[45, 'A', 'L'],
								[57, 'A', 'R']
							],
							'A minor, hands together: both hands start on A, an octave apart.',
							'Two octaves of keys from the A below the A below middle C. The left hand starts on the low A and the right hand on the A below middle C'
						)
					]
				}
			],
			drills: [
				scale(
					'minor-scales/natural',
					'A natural minor',
					'All white keys from A. Listen for the lowered third.',
					72,
					A,
					'minor',
					'upDown1'
				),
				scale(
					'minor-scales/natural-thirds',
					'A natural minor in thirds',
					'The same test as in major: thirds show what you really know.',
					60,
					A,
					'minor',
					'thirds'
				),
				bothHands(scale('', '', '', 60, A, 'minor', 'upDown1'), {
					id: 'minor-scales/natural-hands-together',
					title: 'A natural minor, hands together',
					note: 'The left hand plays the same scale an octave lower. Both stay on the white keys.',
					left: 'together'
				})
			]
		},
		guitar: {
			sections: [
				{
					blocks: [
						{
							text: 'The minor pentatonic of [[pentatonic-scales]] is the same scale with two notes left out: the 2nd and the ♭6th. In A those are B and F. Put them back and the pentatonic becomes the natural minor.',
							cites: [3]
						}
					]
				},
				{
					heading: 'Two notes in a position you know',
					blocks: [
						{
							text: 'The position at fret 5 keeps every note of the pentatonic. In the figure the A notes are squares, the rest of the pentatonic is outlined and the two added notes are triangles.'
						},
						{
							kind: 'fretboard',
							from: 4,
							to: 10,
							dots: minorPositionDots(MINOR_FIRST),
							caption: 'A natural minor at fret 5. The triangles are B and F, the notes the pentatonic leaves out.',
							description: `A natural minor from fret ${MINOR_FIRST.lowest} to fret ${MINOR_FIRST.highest}: the A minor pentatonic at fret 5 with B and F added. B is on ${placeList(
								MINOR_FIRST.places.filter((place) => pitchClass(place.note) === 11)
							)}. F is on ${placeList(MINOR_FIRST.places.filter((place) => pitchClass(place.note) === 5))}`
						},
						{
							text: 'B is always two frets above an A on the same string, and F one fret above an E. On string 6, B sits at fret 7 between A and C. On string 5, F sits at fret 8, right after E.'
						},
						{
							text: 'Keep one finger for each fret from 5 to 8. The F on string 2 takes finger 2 at fret 6. The B on string 4 is at fret 9, so finger 4 reaches one fret further.'
						},
						{
							text: 'Listen for the two notes. B is a whole step above A, and F only a half step above E. Hold each one for a beat, then let it fall to the note below.'
						}
					]
				},
				{
					heading: 'The relative minor on the neck',
					blocks: [
						{
							text: 'On one string the relative minor is three frets down: C at fret 8 of string 6, A at fret 5.',
							cites: [1, 2]
						},
						{
							kind: 'fretboard',
							from: 4,
							to: 10,
							dots: relativeMajorDots(MINOR_FIRST),
							caption: 'The same position as C major. Now every C is a square.',
							description: `The same notes as the last figure, from fret ${MINOR_FIRST.lowest} to fret ${MINOR_FIRST.highest}, read as C major. The C notes are on ${placeList(
								MINOR_FIRST.places.filter((place) => pitchClass(place.note) === C)
							)}`
						},
						{
							text: `So every position of A minor is a position of C major. Position 1 of A minor, on the E form of Am, holds the same notes as the position on the G form of C. In every pair the form of C comes one step before the form of Am in C, A, G, E, D: ${RELATIVE_POSITIONS.map(
								({ minor, major }) => `${major.form} with ${minor.form}`
							).join(', ')}.`
						},
						{
							text: 'The notes are the same, but the scales are not. What makes the position A minor or C major is the note a line comes home to, and the chord under it. Over Am, rest on A. Over C, rest on C.',
							cites: [3]
						}
					]
				},
				{
					heading: 'The drills',
					blocks: [
						{
							text: 'The first drill plays the pentatonic up and down, then the natural minor in the same place, so you hear the two notes arrive. Each drill picks eighth notes, down and up in turn.'
						},
						{
							text: 'The third drill stays in the position at fret 5. It plays C major from the C on string 6 to the C on string 1 and back, then A minor from A to A. Your hand does not move. Only the note you start and end on changes.'
						}
					]
				}
			],
			drills: [
				positionTab(
					'minor-scale-and-relative-minor/pentatonic-then-minor',
					'Pentatonic, then natural minor',
					'The pentatonic at fret 5 up and down, then the natural minor in the same place. Listen for B and F.',
					START_BPM,
					PENTATONIC_THEN_MINOR
				),
				positionTab(
					'minor-scale-and-relative-minor/minor-in-thirds',
					'Natural minor in thirds',
					'Up the position in thirds, then back down. Each pair skips one note.',
					START_BPM,
					[...eighths(thirds(MINOR_FIRST)), ...eighths(thirds(MINOR_FIRST, true))]
				),
				positionTab(
					'minor-scale-and-relative-minor/c-major-then-a-minor',
					'C major, then A minor',
					'One position, two scales. Start and end C major on C, then A minor on A.',
					START_BPM,
					[...eighths(upAndDown(rootToRoot(MINOR_FIRST, C))), ...eighths(upAndDown(rootToRoot(MINOR_FIRST, A)))]
				),
				positionTab(
					'minor-scale-and-relative-minor/pentatonic-then-minor-faster',
					'Pentatonic, then natural minor, faster',
					'The first drill again. Keep finger 4 ready for the B at fret 9.',
					FASTER_BPM,
					PENTATONIC_THEN_MINOR
				)
			]
		}
	},
	ear: MINOR_EAR_DRILLS,
	cards: writtenCards('natural-minor', [
		textCard(
			'third',
			'What makes a scale minor?',
			'Its third note, a half step lower than in the major scale of the same name.'
		),
		textCard(
			'steps',
			'What is the pattern of steps in natural minor?',
			'Whole, half, whole, whole, half, whole, whole.'
		),
		textCard(
			'relative',
			'On which degree of a major scale does its relative minor start?',
			'The 6th, three half steps below the major key’s root.'
		),
		textCard(
			'home',
			'A minor and C major share every note. What tells them apart?',
			'The note a line comes home to, and the chord under it. Over Am, rest on A. Over C, rest on C.'
		)
	]),
	sources: [SOURCES.minorScales, SOURCES.relativeKey, SOURCES.minorScalesOnGuitar]
};

export const harmonicAndMelodicMinor: Concept = {
	id: 'harmonic-and-melodic-minor',
	title: 'Harmonic and melodic minor',
	aka: [],
	summary: 'Minor with a raised seventh, or with a raised sixth and seventh.',
	tags: ['scales'],
	buildsOn: ['natural-minor'],
	sections: [
		{
			blocks: [
				{
					text: 'Harmonic and melodic minor change the sixth and seventh notes of [[natural-minor]]. Harmonic minor raises the seventh, which leaves a wide gap of three half steps just before it. Melodic minor raises the sixth as well, to smooth that gap over.',
					cites: [1]
				},
				{
					text: 'Traditionally melodic minor goes up with its raised notes and comes down as natural minor. The drill here keeps the raised notes in both directions, so you practice the one fingering.',
					cites: [1]
				}
			]
		}
	],
	parts: {
		keys: {
			sections: [],
			drills: [
				scale(
					'minor-scales/harmonic',
					'A harmonic minor',
					'G becomes G sharp. Feel the stretch from F up to it.',
					66,
					A,
					'harmonicMinor',
					'upDown1'
				),
				scale(
					'minor-scales/melodic',
					'A melodic minor',
					'F sharp and G sharp, both ways.',
					66,
					A,
					'melodicMinor',
					'upDown1'
				)
			]
		}
	},
	ear: [],
	cards: writtenCards('harmonic-and-melodic-minor', [
		textCard(
			'harmonic',
			'What does harmonic minor change in natural minor?',
			'It raises the seventh. That leaves a gap of three half steps just before it.'
		),
		textCard(
			'melodic',
			'What does melodic minor change in natural minor?',
			'It raises the sixth and the seventh. The raised sixth smooths over the gap of harmonic minor.'
		),
		textCard(
			'coming-down',
			'Traditionally, how does melodic minor come down?',
			'As natural minor. Only going up does it use its raised notes.'
		)
	]),
	sources: [SOURCES.minorScales]
};

const FIRST_THREE_PENTATONIC = eachPosition(PENTATONIC_POSITIONS.slice(0, 3));

export const pentatonicScales: Concept = {
	id: 'pentatonic-scales',
	title: 'Pentatonic scales',
	aka: [],
	summary: 'Five notes and no half steps, as major or minor, and the five positions on the neck.',
	tags: ['scales'],
	buildsOn: ['major-scale', 'natural-minor'],
	sections: [
		{
			blocks: [
				{
					text: 'The pentatonic scale has five notes where a major scale has seven. It leaves out the two notes that make half steps, so no two of its notes sit right next to each other. That is why almost anything you play in it sounds fine.',
					cites: [1, 2]
				},
				{
					text: 'The same five notes give a major pentatonic or a minor one, depending on which you treat as home. C major pentatonic and A minor pentatonic are the same notes.'
				},
				{
					text: 'A minor pentatonic is A, C, D, E and G. Counted from A they are degrees 1, ♭3, 4, 5 and ♭7 of the A minor scale, which is the natural minor with its 2nd and 6th left out.',
					cites: [3, 4]
				},
				{
					text: 'It holds all three notes of an A minor chord, A, C and E, so every note of it sits well over that chord.',
					cites: [3]
				}
			]
		}
	],
	parts: {
		keys: {
			sections: [],
			drills: [
				scale(
					'pentatonic-blues/c-major-pentatonic',
					'C major pentatonic',
					'C major without F or B. Notice the two bigger gaps.',
					76,
					C,
					'majorPentatonic',
					'upDown1'
				),
				scale(
					'pentatonic-blues/a-minor-pentatonic',
					'A minor pentatonic, two octaves',
					'The same five keys, with A as home.',
					76,
					A,
					'minorPentatonic',
					'upDown2'
				),
				scale(
					'pentatonic-blues/a-minor-pentatonic-skips',
					'A minor pentatonic in skips',
					'Every note is followed by the one two places above it.',
					66,
					A,
					'minorPentatonic',
					'thirds'
				)
			]
		},
		guitar: {
			sections: [
				{
					blocks: [
						{
							text: 'A scale position is a set of notes the fretting hand reaches without moving along the neck. The minor pentatonic is the one to learn first: blues and rock players improvise with it more than with any other scale.',
							cites: [3]
						}
					]
				},
				{
					heading: 'The position at fret 5',
					blocks: [
						{
							text: 'Put finger 1 on string 6 at fret 5. That is A, the root. The hand stays here, one finger to a fret: finger 1 plays fret 5, finger 3 fret 7 and finger 4 fret 8.',
							cites: [4]
						},
						{
							text: 'Finger 2 has no note in this position. Keep it over fret 6 anyway, so the other fingers stay one fret apart.'
						},
						{
							text: 'Every string has two notes. Strings 6, 2 and 1 use frets 5 and 8, with fingers 1 and 4. Strings 5, 4 and 3 use frets 5 and 7, with fingers 1 and 3.',
							cites: [4]
						},
						{
							text: 'The roots are on string 6 at fret 5, string 4 at fret 7 and string 1 at fret 5: three A’s, an octave apart. Start and end on one of them and the scale sounds finished.'
						},
						{
							kind: 'fretboard',
							from: 5,
							to: 8,
							dots: PENTATONIC_DOTS,
							caption: 'A minor pentatonic at fret 5. The squares are the roots, A.',
							description:
								'Frets 5 to 8 on all six strings. Low E string: A at fret 5, the root, and C at fret 8. A string: D at fret 5, E at fret 7. D string: G at fret 5, A at fret 7, the root. G string: C at fret 5, D at fret 7. B string: E at fret 5, G at fret 8. High E string: A at fret 5, the root, and C at fret 8'
						}
					]
				},
				{
					heading: 'Three ways through it',
					blocks: [
						{
							text: 'Up and down plays the twelve notes from the low A to the high C and back, with alternate picking as in [[picking-down-and-up]]. Say the note names as you go.',
							cites: [4]
						},
						{
							text: 'In threes plays three notes, then starts again one note higher: A C D, C D E, D E G, and on up to G A C. It breaks the habit of running the scale as one line.'
						},
						{
							text: 'In pairs of strings stays on two strings at a time, four notes up and four back down, then moves across one string. Each pair is a small shape of its own, and lead lines often stay inside one.'
						},
						{
							text: '[[hammer-ons-pull-offs-and-slides]] plays hammer-ons and pull-offs inside this position, and [[bends-and-vibrato]] bends its notes.'
						}
					]
				},
				{
					heading: 'The five positions',
					blocks: [
						{
							text: 'The position at fret 5 is one of five. Together the five cover the neck, and each one is named for the chord form it sits on.',
							cites: [5]
						},
						{
							text: 'A, C and E are the A minor chord, so every position holds one of the five forms of Am from [[caged-shapes]]. D and G sit around it.',
							cites: [3]
						},
						{
							text: 'In each figure the A notes are squares, the rest of the chord form is filled and every other note of the scale is an outline. Find the chord form first, then the notes around it.'
						},
						{
							text: 'Position 1 is the position at fret 5. It sits on the E form of Am: the Em shape barred at fret 5.'
						},
						positionFigure(PENTATONIC_POSITIONS[0], 0, A, 'Am'),
						{
							text: 'Position 2 sits on the D form, with its root on string 4 at fret 7. Position 3 sits on the C form, with its root on string 5 at fret 12.'
						},
						positionFigure(PENTATONIC_POSITIONS[1], 1, A, 'Am'),
						positionFigure(PENTATONIC_POSITIONS[2], 2, A, 'Am'),
						{
							text: 'Position 4 sits on the A form at fret 12: the open Am, an octave higher. Position 5 sits on the G form. It is also at frets 2 to 5, twelve frets lower, and from there it joins position 1.'
						},
						positionFigure(PENTATONIC_POSITIONS[3], 3, A, 'Am'),
						positionFigure(PENTATONIC_POSITIONS[4], 4, A, 'Am'),
						{
							text: 'Every position has two notes on each string. Use one finger for each fret, finger 1 on the lowest fret. Position 3 spans five frets: finger 1 takes fret 9 and finger 4 stretches to fret 13 on string 2.'
						}
					]
				},
				{
					heading: 'How two positions join',
					blocks: [
						{
							text: 'Neighboring positions share notes. The top note on each string of position 1 is the bottom note of position 2 on the same string. The same is true of every pair, so the five positions are one pattern cut into overlapping pieces.',
							cites: [6]
						},
						{
							kind: 'fretboard',
							from: 4,
							to: 11,
							dots: [...positionDots(PENTATONIC_POSITIONS[0], A), ...positionDots(PENTATONIC_POSITIONS[1], A)].filter(
								(dot, i, all) => all.findIndex((other) => samePlace(dot, other)) === i
							),
							spans: PENTATONIC_POSITIONS.slice(0, 2).map(({ position }, i) => ({
								from: position.lowest,
								to: position.highest,
								label: `Position ${i + 1}`
							})),
							caption: 'Positions 1 and 2 together. The notes at frets 7 and 8 belong to both.',
							description: `Positions 1 and 2 on one board, frets 5 to 10. They share ${placeList(
								PENTATONIC_POSITIONS[0].position.places.filter((place) =>
									PENTATONIC_POSITIONS[1].position.places.some((other) => samePlace(place, other))
								)
							)}`
						},
						{
							text: 'To move from one position to the next, keep going up a string past the shared note. On string 5, play D and E in position 1, then G at fret 10. The hand is now in position 2.'
						},
						{
							text: 'The climb drill goes up two strings in each position: strings 6 and 5 in position 1, 4 and 3 in position 2, then 2 and 1 in position 3. It shifts on string 5 to G at fret 10 and on string 3 to G at fret 12, then comes back down the same way.'
						}
					]
				},
				{
					heading: 'The drills',
					blocks: [
						{
							text: 'The position drills play each position up and back down in eighth notes, picking down and up in turn. Before each position starts, look at where its chord form is.'
						}
					]
				}
			],
			drills: [
				tab(
					'minor-pentatonic/up-and-down',
					'Up and down the position',
					'Low A to high C and back in eighths, alternate picking. Fingers 1, 3 and 4 only.',
					START_BPM,
					PENTATONIC_UP_AND_DOWN
				),
				tab(
					'minor-pentatonic/threes',
					'In threes',
					'A C D, C D E, D E G, and on up. Each group starts one note higher than the last.',
					START_BPM,
					PENTATONIC_THREES
				),
				tab(
					'minor-pentatonic/pairs-of-strings',
					'In pairs of strings',
					'Four notes up and four down on strings 6 and 5, then one string higher each bar.',
					START_BPM,
					PENTATONIC_PAIRS
				),
				tab(
					'minor-pentatonic/up-and-down-faster',
					'Up and down the position, faster',
					'The first drill again. Keep each finger over its fret, so the hand never moves.',
					FASTER_BPM,
					PENTATONIC_UP_AND_DOWN
				),
				positionTab(
					'five-positions-of-the-pentatonic/positions-1-to-3',
					'Positions 1 to 3',
					'Each position up and down, three bars each. Move the hand during the held last note.',
					START_BPM,
					FIRST_THREE_PENTATONIC
				),
				positionTab(
					'five-positions-of-the-pentatonic/positions-4-and-5',
					'Positions 4 and 5',
					'Position 4 from fret 12 on the A form, then position 5 from fret 14 on the G form.',
					START_BPM,
					eachPosition(PENTATONIC_POSITIONS.slice(3))
				),
				positionTab(
					'five-positions-of-the-pentatonic/climb',
					'Climb through positions 1 to 3',
					'Two strings in each position. Shift on string 5 and on string 3, and come back down the same way.',
					START_BPM,
					eighths(upAndDown(PENTATONIC_CLIMB))
				),
				positionTab(
					'five-positions-of-the-pentatonic/positions-1-to-3-faster',
					'Positions 1 to 3, faster',
					'The first drill again. Find each chord form before you play its position.',
					FASTER_BPM,
					FIRST_THREE_PENTATONIC
				)
			]
		}
	},
	ear: [],
	cards: writtenCards('pentatonic-scales', [
		textCard(
			'no-half-steps',
			'Why does almost anything played in a pentatonic scale sound fine?',
			'It leaves out the two notes that make half steps, so no two of its notes sit right next to each other.'
		),
		textCard(
			'major-or-minor',
			'Which major pentatonic has the same notes as A minor pentatonic?',
			'C major pentatonic. Which one you hear depends on which note is home.'
		),
		textCard(
			'degrees',
			'Which degrees of natural minor make the minor pentatonic?',
			'1, ♭3, 4, 5 and ♭7. The 2nd and 6th are left out.'
		)
	]),
	sources: [
		SOURCES.pentatonic,
		SOURCES.modes,
		SOURCES.pentatonicScale,
		SOURCES.aMinorPentatonic,
		SOURCES.cagedPentatonic,
		SOURCES.connectPentatonic
	]
};

/** The ♭5 of A and of E: the blue note in each key. */
const E_FLAT = 3;
const B_FLAT = 10;
/** A blues in the position at fret 5, on the E form of Am. */
const A_BLUES = scalePositions(TUNINGS.guitar, A, 'blues')[0];
/** E blues in the open position: the same shape as A_BLUES, with the open strings as the nut. */
const E_BLUES = scalePositions(TUNINGS.guitar, E, 'blues')[0];

export const bluesScale: Concept = {
	id: 'blues-scale',
	title: 'Blues scale',
	aka: [],
	summary: 'The minor pentatonic with one note added between its fourth and fifth.',
	tags: ['scales'],
	buildsOn: ['pentatonic-scales'],
	sections: [
		{
			heading: 'The blue note',
			blocks: [
				{
					text: 'The blues scale is the minor pentatonic with one note added, between its fourth and fifth. The pentatonic sits inside the blues scale as well as inside the major scale.',
					cites: [1]
				},
				{
					text: 'The added note is the flat fifth, called the blue note. In A it is E♭, between D and E. In E it is B♭, between A and B. The scale fits over a whole twelve-bar blues.',
					cites: [2]
				}
			]
		}
	],
	parts: {
		keys: {
			sections: [],
			drills: [
				scale(
					'pentatonic-blues/a-blues',
					'A blues',
					'Minor pentatonic plus the black key between D and E. Lean on it, then move off.',
					72,
					A,
					'blues',
					'upDown1'
				)
			]
		},
		guitar: {
			sections: [
				{
					heading: 'One note in the pentatonic position',
					blocks: [
						{
							text: 'Start from the A minor pentatonic at fret 5 from [[pentatonic-scales]]. The blue note goes in twice: one fret above D on string 5, and one fret below E on string 3.'
						},
						{
							kind: 'fretboard',
							from: A_BLUES.lowest - 1,
							to: A_BLUES.highest + 1,
							dots: markedDots(A_BLUES, A, E_FLAT, 'E♭'),
							caption: 'A blues at fret 5. The triangles are E♭, the blue note.',
							description: `A blues from fret ${A_BLUES.lowest} to fret ${A_BLUES.highest}: the A minor pentatonic with E♭ added. Every A is a square. E♭ is on ${placesOfNote(A_BLUES, E_FLAT)}`
						},
						{
							text: 'On string 5 the three notes D, E♭ and E sit at frets 5, 6 and 7, one finger each. On string 3, E♭ is at fret 8 under finger 4, right after D at fret 7.'
						}
					]
				},
				{
					heading: 'The same shape in E',
					blocks: [
						{
							text: 'Move the position down five frets and it is E blues, with the open strings in place of fret 5. The blue note B♭ is at fret 1 of string 5 and fret 3 of string 3.'
						},
						{
							kind: 'fretboard',
							from: E_BLUES.lowest,
							to: E_BLUES.highest + 1,
							dots: markedDots(E_BLUES, E, B_FLAT, 'B♭'),
							caption: 'E blues in the open position. The triangles are B♭, the blue note.',
							description: `E blues from the open strings to fret ${E_BLUES.highest}. Every E is a square. B♭ is on ${placesOfNote(E_BLUES, B_FLAT)}`
						},
						{
							text: 'The blue note is a passing note. Play it on the way from the fourth to the fifth, or bend up to it, and do not stop on it.'
						}
					]
				}
			],
			drills: [
				positionTab(
					'blues-scale/a-first-position',
					'A blues at fret 5',
					'Up the position and back down. The E♭ comes between D and E on strings 5 and 3.',
					START_BPM,
					eachPosition([{ position: A_BLUES }])
				),
				positionTab(
					'blues-scale/e-open-position',
					'E blues, open',
					'The same shape with the open strings as fret 5. B♭ is at fret 1 and fret 3.',
					START_BPM,
					eachPosition([{ position: E_BLUES }])
				),
				positionTab(
					'blues-scale/a-first-position-faster',
					'A blues at fret 5, faster',
					'The first drill again. Keep the blue note short.',
					FASTER_BPM,
					eachPosition([{ position: A_BLUES }])
				)
			]
		}
	},
	ear: [],
	cards: writtenCards('blues-scale', [
		textCard(
			'blue-note',
			'Which note does the blues scale add to the minor pentatonic?',
			'The flat fifth, between the fourth and the fifth. It is called the blue note.'
		),
		textCard('in-a', 'What is the blue note in A?', 'E♭, between D and E.'),
		textCard(
			'passing',
			'How is the blue note played?',
			'As a passing note, on the way from the fourth to the fifth, or bent up to. Do not stop on it.'
		)
	]),
	sources: [SOURCES.pentatonic, SOURCES.bluesScale]
};
