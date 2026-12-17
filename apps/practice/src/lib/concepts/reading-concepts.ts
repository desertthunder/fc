import type { ScaleName } from '@fc/theory';
import { SOURCES } from './sources';
import { bothHands, handsFigure } from './two-hands';
import { textCard, written } from './written';
import type { ExampleStep, LessonDrill, StaffFigure } from './content';
import type { Concept } from './types';

const C = 0;
const F = 5;
const G = 7;

/** A one-octave scale drill read from a staff, which opens with the staff switched on. */
const staffScale = (
	id: string,
	title: string,
	note: string,
	key: number,
	scale: ScaleName,
	staff: 'treble' | 'bass'
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'keys',
	bpm: 60,
	staff,
	settings: { type: 'scale', key, scale, pattern: 'upDown1', octave: staff === 'treble' ? 1 : 0 }
});

/** One note a beat, the last held for two. */
const line = (notes: readonly number[]): ExampleStep[] =>
	notes.map((note, i) => ({ beats: i === notes.length - 1 ? 2 : 1, notes: [note] }));

/** Single notes on one staff, each named under it. */
const named = (
	clef: StaffFigure['clef'],
	pitches: readonly string[],
	caption: string,
	description: string
): StaffFigure => ({
	kind: 'staff',
	clef,
	notes: pitches.map((pitch) => ({ pitches: [pitch], name: pitch.replace(/\d/, '') })),
	caption,
	description
});

export const staffAndTrebleClef: Concept = written({
	id: 'staff-and-treble-clef',
	title: 'The staff and treble clef',
	aka: ['G clef', 'Lines and spaces', 'Ledger lines', 'Middle C'],
	summary: 'Five lines and four spaces, the G clef that names them, ledger lines and middle C.',
	tags: ['reading', 'notes'],
	buildsOn: ['note-names'],
	sections: [
		{
			blocks: [
				{
					text: 'Music is written on a staff: five lines and the four spaces between them, counted from the bottom. Each line and each space is one letter, and a note sits either on a line or in a space. The higher a note sits, the higher it sounds.',
					cites: [2]
				},
				{
					text: 'A clef at the start of the staff says which letter each line is. The treble clef is a G clef: its curl wraps around the second line, and that line is the G above middle C. Every other line and space follows from it.',
					cites: [1, 2]
				},
				named(
					'treble',
					['G4'],
					'The treble clef curls around the second line from the bottom, which is G.',
					'A treble staff with one note, G, on the second line, where the curl of the clef wraps'
				)
			]
		},
		{
			heading: 'Lines and spaces',
			blocks: [
				{
					text: 'From the bottom, the lines are E, G, B, D and F: Every Good Bird Does Fly. The spaces, from the bottom, spell FACE: F, A, C and E.',
					cites: [1]
				},
				named(
					'treble',
					['E4', 'G4', 'B4', 'D5', 'F5'],
					'The lines: E, G, B, D, F. Every Good Bird Does Fly.',
					'A treble staff with a note on each of the five lines, from the bottom'
				),
				named(
					'treble',
					['F4', 'A4', 'C5', 'E5'],
					'The spaces: F, A, C, E. They spell FACE.',
					'A treble staff with a note in each of the four spaces, from the bottom'
				),
				{
					kind: 'example',
					title: 'The lines, then the spaces',
					detail: 'E, G, B, D and F, then F, A, C and E',
					steps: line([64, 67, 71, 74, 77, 65, 69, 72, 76])
				}
			]
		},
		{
			heading: 'Ledger lines and middle C',
			blocks: [
				{
					text: 'A note above or below the staff sits on a short extra line, a ledger line, as wide as the note. Ledger lines carry the pattern on: line, space, line.',
					cites: [1, 2]
				},
				{
					text: 'Middle C sits on the first ledger line below the treble staff. D sits just under the bottom line, and E is on it. Above the staff, G sits on top of the F line and A is on the first ledger line above.',
					cites: [3]
				},
				named(
					'treble',
					['C4', 'D4', 'E4', 'F5', 'G5', 'A5'],
					'Middle C on the ledger line below the staff, and A on the ledger line above.',
					'A treble staff with C, D and E climbing from the ledger line below the staff to the bottom line, then F, G and A climbing from the top line to the ledger line above'
				),
				{
					kind: 'example',
					title: 'From middle C',
					detail: 'C major up one octave from middle C and back',
					steps: line([60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60])
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'These drills open with the staff switched on: each bar is drawn on the treble staff above the note names. Read the staff first and check the names only when you are lost. Middle C is the C nearest the middle of the keyboard.'
				},
				{
					text: 'G major needs one sharp. Each F is written with a ♯ in front of it, and you play the black key just above F.'
				}
			]
		}
	],
	cards: [
		textCard(
			'clef',
			'Which line does the treble clef mark?',
			'The second line from the bottom, the G above middle C. The clef’s curl wraps around it.'
		),
		textCard(
			'lines',
			'What are the lines of the treble staff, from the bottom?',
			'E, G, B, D and F: Every Good Bird Does Fly.'
		),
		textCard('spaces', 'What do the spaces of the treble staff spell, from the bottom?', 'FACE: F, A, C and E.'),
		textCard('middle-c', 'Where is middle C on the treble staff?', 'On the first ledger line below the staff.')
	],
	sources: [SOURCES.readingClefs, SOURCES.staff, SOURCES.keyboardAndGrandStaff],
	drills: [
		staffScale(
			'staff-and-treble-clef/c-major',
			'C major from middle C, read from the staff',
			'Middle C on the ledger line up to the C in the third space, and back.',
			C,
			'major',
			'treble'
		),
		staffScale(
			'staff-and-treble-clef/g-major',
			'G major on the treble staff',
			'G on the second line up to G above the staff. Watch for the ♯ on each F.',
			G,
			'major',
			'treble'
		)
	]
});

export const bassClef: Concept = written({
	id: 'bass-clef',
	title: 'Bass clef',
	aka: ['F clef'],
	summary: 'The F clef: its lines and spaces, and middle C on the ledger line above.',
	tags: ['reading'],
	buildsOn: ['staff-and-treble-clef'],
	sections: [
		{
			blocks: [
				{
					text: 'The bass clef is an F clef. Its two dots sit either side of the fourth line from the bottom, and that line is the F below middle C. It names a lower stretch of notes than the treble clef, on the same five lines.',
					cites: [1, 2]
				},
				named(
					'bass',
					['F3'],
					'The two dots of the bass clef sit either side of the fourth line, which is F.',
					'A bass staff with one note, F, on the fourth line from the bottom, between the two dots of the clef'
				)
			]
		},
		{
			heading: 'Lines and spaces',
			blocks: [
				{
					text: 'From the bottom, the lines are G, B, D, F and A: Good Bikes Don’t Fall Apart. The spaces, from the bottom, are A, C, E and G: All Cows Eat Grass.',
					cites: [1]
				},
				named(
					'bass',
					['G2', 'B2', 'D3', 'F3', 'A3'],
					'The lines: G, B, D, F, A. Good Bikes Don’t Fall Apart.',
					'A bass staff with a note on each of the five lines, from the bottom'
				),
				named(
					'bass',
					['A2', 'C3', 'E3', 'G3'],
					'The spaces: A, C, E, G. All Cows Eat Grass.',
					'A bass staff with a note in each of the four spaces, from the bottom'
				),
				{
					kind: 'example',
					title: 'The lines, then the spaces',
					detail: 'G, B, D, F and A, then A, C, E and G',
					steps: line([43, 47, 50, 53, 57, 45, 48, 52, 55])
				}
			]
		},
		{
			heading: 'Middle C from below',
			blocks: [
				{
					text: 'Middle C sits on the first ledger line above the bass staff. A is the top line, B sits just above it, and C is next. The C in the second space is an octave lower.',
					cites: [3]
				},
				named(
					'bass',
					['C3', 'C4'],
					'C in the second space, and middle C an octave higher on the ledger line above.',
					'A bass staff with C in the second space, then middle C on the first ledger line above the staff'
				),
				{
					kind: 'example',
					title: 'Up to middle C',
					detail: 'C major from the C in the second space up to middle C and back',
					steps: line([48, 50, 52, 53, 55, 57, 59, 60, 59, 57, 55, 53, 52, 50, 48])
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'These drills open with the staff switched on, drawn in bass clef. Both sit below middle C, so play them with your left hand if you like: any hand counts.'
				},
				{
					text: 'F major needs one flat. Each B is written with a ♭ in front of it, and you play the black key just below B.'
				},
				{
					text: 'The last drill is for the left hand alone: C major from the C below middle C up to middle C and back, the same notes as the first drill, read from the same staff. Only the left hand counts.'
				},
				handsFigure(
					48,
					60,
					[[48, 'C', 'L']],
					'The left hand starts on the C below middle C, the C in the second space of the bass staff.',
					'One octave of keys from the C below middle C up to middle C, with the low C marked for the left hand'
				)
			]
		}
	],
	cards: [
		textCard(
			'clef',
			'Which line does the bass clef mark?',
			'The fourth line from the bottom, the F below middle C. The clef’s two dots sit either side of it.'
		),
		textCard(
			'lines',
			'What are the lines of the bass staff, from the bottom?',
			'G, B, D, F and A: Good Bikes Don’t Fall Apart.'
		),
		textCard('spaces', 'What are the spaces of the bass staff, from the bottom?', 'A, C, E and G: All Cows Eat Grass.'),
		textCard('middle-c', 'Where is middle C on the bass staff?', 'On the first ledger line above the staff.')
	],
	sources: [SOURCES.readingClefs, SOURCES.staff, SOURCES.keyboardAndGrandStaff],
	drills: [
		staffScale(
			'bass-clef/c-major',
			'C major up to middle C, read from the staff',
			'The C in the second space up to middle C on the ledger line, and back.',
			C,
			'major',
			'bass'
		),
		staffScale(
			'bass-clef/f-major',
			'F major on the bass staff',
			'F on the fourth line up to the F above middle C. Watch for the ♭ on each B.',
			F,
			'major',
			'bass'
		),
		bothHands(staffScale('', '', '', C, 'major', 'bass'), {
			id: 'bass-clef/c-major-left-hand',
			title: 'C major, left hand alone',
			note: 'Read it from the bass staff and play it with the left hand: thumb on G going up, third finger crossing over to A.',
			left: 'alone',
			octave: 1
		})
	]
});

export const grandStaff: Concept = written({
	id: 'grand-staff',
	title: 'The grand staff',
	aka: ['Great staff', 'Great stave'],
	summary: 'A treble staff and a bass staff joined, with middle C on the ledger line between them.',
	tags: ['reading'],
	buildsOn: ['bass-clef'],
	sections: [
		{
			blocks: [
				{
					text: 'A grand staff is a treble staff above a bass staff, joined on the left by a line and a brace. It is used for parts too wide for one staff, so the two are read together as one.',
					cites: [1, 2]
				},
				{
					kind: 'staff',
					clef: 'grand',
					notes: [{ pitches: ['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5'], name: 'C major' }],
					caption:
						'A C major chord spread across the grand staff, from the C in the bass staff to the C in the treble.',
					description:
						'A grand staff, treble above bass, joined by a brace, with one chord: C, E and G in the bass staff, middle C on its ledger line, and E, G and C in the treble staff'
				}
			]
		},
		{
			heading: 'Middle C between the staves',
			blocks: [
				{
					text: 'Middle C sits on the one ledger line between the two staves. Written on the treble staff it is the first ledger line below. Written on the bass staff it is the first ledger line above. Both are the same note.',
					cites: [1]
				},
				{
					text: 'From middle C, count down into the bass staff: B just above it, then A on its top line. Count up into the treble staff: D just below it, then E on its bottom line. The two staves read as one ladder of lines and spaces with middle C in the middle.'
				},
				{
					kind: 'staff',
					clef: 'grand',
					notes: ['A3', 'B3', 'C4', 'D4', 'E4'].map((pitch) => ({ pitches: [pitch], name: pitch.replace(/\d/, '') })),
					caption: 'A and B at the top of the bass staff, middle C between, D and E at the bottom of the treble.',
					description:
						'A grand staff with five notes climbing from the top line of the bass staff, A, through middle C on the ledger line between the staves, to E on the bottom line of the treble staff'
				},
				{
					kind: 'example',
					title: 'Across the gap',
					detail: 'A, B, C, D and E, from the bass staff into the treble and back',
					steps: line([57, 59, 60, 62, 64, 62, 60, 59, 57])
				},
				{
					kind: 'example',
					title: 'Two octaves of C major',
					detail: 'From the C in the bass staff to the C in the treble staff',
					steps: line([48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72])
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'On the keyboard the treble staff is mostly the right hand’s and the bass staff the left’s. Middle C, between them, is where the two hands meet.',
					cites: [1]
				},
				{
					text: 'In the drill the left hand reads C major from the bass staff, from the C below middle C, while the right hand reads it from the treble staff, from middle C. The hands play together, an octave apart.'
				},
				handsFigure(
					48,
					72,
					[
						[48, 'C', 'L'],
						[60, 'C', 'R']
					],
					'The left hand starts on C in the bass staff and the right hand on middle C.',
					'Two octaves of keys from the C below middle C. The left hand starts on the low C and the right hand on middle C'
				)
			]
		}
	],
	cards: [
		textCard(
			'what',
			'What is a grand staff?',
			'A treble staff above a bass staff, joined on the left by a line and a brace, and read as one.'
		),
		textCard(
			'middle-c',
			'Where is middle C on the grand staff?',
			'On the one ledger line between the two staves. It is the same note on either staff.'
		),
		textCard(
			'around-middle-c',
			'Which notes sit either side of middle C on the grand staff?',
			'Below it, B just above the bass staff, then A on its top line. Above it, D just below the treble staff, then E on its bottom line.'
		)
	],
	sources: [SOURCES.keyboardAndGrandStaff, SOURCES.staff],
	drills: [
		bothHands(staffScale('', '', '', C, 'major', 'treble'), {
			id: 'grand-staff/c-major-hands-together',
			title: 'C major, hands together',
			note: 'Read both staves at once: the bass staff for the left hand and the treble for the right.',
			left: 'together',
			staff: 'grand'
		})
	]
});
