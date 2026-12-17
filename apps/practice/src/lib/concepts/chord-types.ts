import { chordShape, parseChordSymbol, slashShape, TUNINGS } from '@fc/theory';
import type { ChordShape, ExampleStep, LessonDrill } from './content';
import { OPEN_CHORDS } from './guitar-playing';
import { SOURCES } from './sources';
import type { Concept } from './types';
import { bothHands, handsFigure } from './two-hands';
import { textCard, written } from './written';

/** A chord changes drill, one bar a chord. */
const changes = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chords: readonly string[],
	instrument: 'keys' | 'guitar'
): LessonDrill => ({
	id,
	title,
	note,
	instrument,
	bpm,
	settings: {
		type: 'changes',
		chords: chords.map((chord) => ({ chord })),
		...(instrument === 'keys' ? { instrument } : {})
	}
});

/** Each chord held for two beats. */
const held = (chords: readonly (readonly number[])[]): ExampleStep[] => chords.map((notes) => ({ beats: 2, notes }));

/** The shape a guitar drill plays a slash chord in, as a diagram. */
const slashDiagram = (name: string): ChordShape => {
	const [symbol, bass] = name.split('/');
	const { root, quality } = parseChordSymbol(symbol);
	const shape = slashShape(TUNINGS.guitar, chordShape('guitar', root, quality), parseChordSymbol(bass).root);
	if (!shape) throw new Error(`No guitar shape for ${name}`);
	return { name, frets: shape.frets, fingers: shape.fingers };
};

export const diminishedAndAugmentedChords: Concept = written({
	id: 'diminished-and-augmented-chords',
	title: 'Diminished and augmented chords',
	aka: ['Diminished triad', 'Augmented triad'],
	summary: 'The two triads whose fifth is a half step off, and where they turn up.',
	tags: ['chords', 'harmony'],
	buildsOn: ['triads'],
	sections: [
		{
			blocks: [
				{
					text: 'A triad is two thirds stacked on a root. Major and minor triads both reach a perfect fifth from the root to the top. Move that fifth by a half step and you get the other two triads.',
					cites: [1]
				},
				{
					text: 'A diminished triad is two minor thirds, such as C, E♭, G♭: its fifth is a half step smaller. An augmented triad is two major thirds, such as C, E, G♯: its fifth is a half step larger. Chord symbols write them C° or Cdim, and C+ or Caug.',
					cites: [1, 2]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 63, name: 'E♭' },
						{ midi: 66, name: 'G♭' }
					],
					caption: 'C diminished: C, E♭ and G♭, two minor thirds.',
					description: 'An octave of keys from middle C, with C, E flat and G flat marked'
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E' },
						{ midi: 68, name: 'G♯' }
					],
					caption: 'C augmented: C, E and G♯, two major thirds.',
					description: 'An octave of keys from middle C, with C, E and G sharp marked'
				},
				{
					kind: 'example',
					title: 'C, C diminished, C augmented',
					detail: 'The same root, the fifth lowered, then raised',
					steps: held([
						[60, 64, 67],
						[60, 63, 66],
						[60, 64, 68]
					]),
					bpm: 72
				},
				{
					text: 'Two major thirds and one more make an octave, so the augmented triad splits it into three equal parts. C+, E+ and G♯+ are the same three notes, and no note sounds like the root. That is why it sounds unsettled.'
				},
				{ text: 'Hear each one on the Chords page: [[chords?root=C&type=dim]] and [[chords?root=C&type=aug]].' }
			]
		},
		{
			heading: 'Where they turn up',
			blocks: [
				{
					text: 'A major key has one diminished triad, on its seventh note: B, D, F in C. It leans toward the home chord, the same job V does. A minor key has one on its second note, D, F, A♭ in C minor, which usually moves on to V.',
					cites: [3]
				},
				{
					text: 'No major or natural minor key has an augmented triad. It turns up mostly as a passing chord: the fifth of the home chord rises a half step, then another. In C, C+, Am the top note climbs G, G♯, A while the rest stays put.',
					cites: [4]
				},
				{
					kind: 'example',
					title: 'C, C+, Am, F',
					detail: 'The top note climbs by half steps',
					steps: held([
						[60, 64, 67],
						[60, 64, 68],
						[60, 64, 69],
						[60, 65, 69]
					]),
					bpm: 72
				},
				{
					text: 'A diminished triad can pass the same way, from below. In C, C♯°, Dm the lowest note climbs C, C♯, D under two notes that hardly move.'
				},
				{
					kind: 'example',
					title: 'C, C♯°, Dm, G',
					detail: 'The lowest note climbs by half steps',
					steps: held([
						[60, 64, 67],
						[61, 64, 67],
						[62, 65, 69],
						[59, 62, 67]
					]),
					bpm: 72
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The first drill climbs the triads of A harmonic minor, the one scale here that holds both: B° on its second note and C+ on its third. The second plays the passing C♯° from the idea.'
				}
			]
		}
	],
	guitar: [
		{
			blocks: [
				{
					text: 'The drill plays C, C+ and Am. For C+, keep fingers 3 and 2 where they are in C, lay finger 1 across the G and B strings at fret 1, and leave the high E string silent.'
				}
			]
		}
	],
	cards: [
		textCard(
			'fifth',
			'What sets diminished and augmented triads apart from major and minor?',
			"The fifth. A diminished triad's fifth is a half step smaller than perfect, and an augmented triad's is a half step larger."
		),
		textCard(
			'thirds',
			'Which thirds stack to make a diminished triad, and which an augmented one?',
			'Two minor thirds make a diminished triad. Two major thirds make an augmented one.'
		),
		textCard(
			'no-root',
			'Why does an augmented triad sound unsettled?',
			'It splits the octave into three equal parts, so no note sounds like the root. C+, E+ and G♯+ are the same three notes.'
		),
		textCard(
			'passing',
			'How does an augmented triad usually turn up in a song?',
			'As a passing chord: the fifth of the home chord rises a half step, then another, as in C, C+, Am.'
		)
	],
	sources: [SOURCES.triads, SOURCES.chordSymbols, SOURCES.diminishedTriad, SOURCES.augmentedTriad],
	drills: [
		{
			id: 'diminished-and-augmented-chords/a-harmonic-minor',
			title: 'A harmonic minor triads, up the scale',
			note: 'Root position. Listen for B° and C+, the second and third chords.',
			instrument: 'keys',
			bpm: 60,
			settings: { type: 'chords', key: 9, scale: 'harmonicMinor', order: 'up', voicing: 'root' }
		},
		changes(
			'diminished-and-augmented-chords/passing-diminished',
			'C, C♯°, Dm, G',
			'Only the lowest note moves into C♯°.',
			66,
			['C', 'C♯°', 'Dm', 'G'],
			'keys'
		),
		changes(
			'diminished-and-augmented-chords/passing-augmented',
			'C, C+, Am',
			'The note on the G string climbs a half step each chord.',
			66,
			['C', 'C+', 'Am', 'Am'],
			'guitar'
		)
	]
});

/** Open chords one finger away from D, A and E, as the guitar part draws them. */
export const ONE_FINGER_CHANGES = {
	D: [
		OPEN_CHORDS.D,
		{ name: 'Dsus2', frets: [null, null, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0] },
		{ name: 'Dsus4', frets: [null, null, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4] },
		{ name: 'D6', frets: [null, null, 0, 2, 0, 2], fingers: [0, 0, 0, 1, 0, 2] }
	],
	A: [
		OPEN_CHORDS.A,
		{ name: 'Asus2', frets: [null, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0] },
		{ name: 'Asus4', frets: [null, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 4, 0] },
		{ name: 'A6', frets: [null, 0, 2, 2, 2, 2], fingers: [0, 0, 1, 2, 3, 4] }
	],
	E: [
		OPEN_CHORDS.E,
		{ name: 'Esus4', frets: [0, 2, 2, 2, 0, 0], fingers: [0, 2, 3, 4, 0, 0] },
		{ name: 'Eadd9', frets: [0, 2, 4, 1, 0, 0], fingers: [0, 2, 4, 1, 0, 0] }
	]
} as const satisfies Record<string, readonly ChordShape[]>;

export const susAndAddChords: Concept = written({
	id: 'sus-and-add-chords',
	title: 'Sus and add chords',
	aka: ['Suspended chords', 'Added tone chords'],
	summary: 'Swap the third for a second or a fourth, or add a note on top.',
	tags: ['chords'],
	buildsOn: ['triads', 'open-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'A sus chord takes the third out of a triad and puts another note in its place: the fourth in sus4, the second in sus2. Csus4 is C, F, G and Csus2 is C, D, G. With no third the chord is neither major nor minor, and it sounds open and unsettled.',
					cites: [1, 2]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 72,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 65, name: 'F', says: 'the fourth, in place of the third' },
						{ midi: 67, name: 'G' }
					],
					caption: 'Csus4: C, F and G. The F stands where E would be.',
					description: 'An octave of keys from middle C, with C, F and G marked'
				},
				{
					text: 'The name comes from older music, where the fourth was held over from the chord before and then fell to the third. Songs often still play it that way, sus4 then the triad, and just as often leave it hanging.',
					cites: [2]
				},
				{
					kind: 'example',
					title: 'C, Csus2, C, Csus4, C',
					detail: 'Only the middle note moves',
					steps: held([
						[60, 64, 67],
						[60, 62, 67],
						[60, 64, 67],
						[60, 65, 67],
						[60, 64, 67]
					]),
					bpm: 72
				}
			]
		},
		{
			heading: 'Add chords',
			blocks: [
				{
					text: 'An add chord keeps the third and puts one more note on top. Cadd9 is C, E, G and D, and C6 is C, E, G and A. An add9 chord has no seventh, which is what sets it apart from a ninth chord. C6 holds the same four notes as Am7.',
					cites: [1, 3]
				},
				{
					kind: 'keyboard',
					from: 60,
					to: 76,
					notes: [
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E' },
						{ midi: 67, name: 'G' },
						{ midi: 74, name: 'D', says: 'the added ninth' }
					],
					caption: 'Cadd9: a C triad with D, the ninth, on top.',
					description: 'Keys from middle C up to the E above, with C, E, G and the D above them marked'
				},
				{
					kind: 'example',
					title: 'C, C6, Cadd9, C',
					detail: 'The triad stays, one note is added',
					steps: held([
						[60, 64, 67],
						[60, 64, 67, 69],
						[60, 64, 67, 74],
						[60, 64, 67]
					]),
					bpm: 72
				},
				{
					text: 'Hear them on the Chords page: [[chords?root=C&type=sus4]], [[chords?root=C&type=sus2]] and [[chords?root=C&type=add9]].'
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'Each drill plays a C triad and its changes in turn. Keep the root and fifth down and move only the note that changes.'
				}
			]
		}
	],
	guitar: [
		{
			blocks: [
				{
					text: 'Each of these is one finger away from an open chord you know. From D, lift finger 2 for Dsus2, put finger 4 on the high E string at fret 3 for Dsus4, or lift finger 3 for D6.'
				},
				{
					kind: 'chords',
					chords: ONE_FINGER_CHANGES.D,
					note: 'Finger 1 and finger 3 stay down through D, Dsus2 and Dsus4.',
					caption: 'D, Dsus2, Dsus4 and D6.',
					description:
						'Four chord diagrams on the top four strings. D: finger 1 on the G string at fret 2, finger 3 on the B string at fret 3, finger 2 on the high E string at fret 2. Dsus2: the same with the high E string open. Dsus4: finger 4 on the high E string at fret 3 instead. D6: the B string open instead'
				},
				{
					text: 'From A, lift finger 3 for Asus2, put finger 4 on the B string at fret 3 for Asus4, or add finger 4 on the high E string at fret 2 for A6.'
				},
				{
					kind: 'chords',
					chords: ONE_FINGER_CHANGES.A,
					note: 'Fingers 1 and 2 stay down through all four.',
					caption: 'A, Asus2, Asus4 and A6.',
					description:
						'Four chord diagrams with the low E string silent. A: fingers 1, 2 and 3 at fret 2 on the D, G and B strings. Asus2: the B string open instead. Asus4: finger 4 on the B string at fret 3 instead. A6: finger 4 added on the high E string at fret 2'
				},
				{ text: 'From E, put finger 4 on the G string at fret 2 for Esus4, or on the D string at fret 4 for Eadd9.' },
				{
					kind: 'chords',
					chords: ONE_FINGER_CHANGES.E,
					note: 'Fingers 2 and 1 stay down. Finger 3 can stay too, under finger 4.',
					caption: 'E, Esus4 and Eadd9.',
					description:
						'Three chord diagrams on all six strings. E: finger 2 on the A string at fret 2, finger 3 on the D string at fret 2, finger 1 on the G string at fret 1. Esus4: finger 4 on the G string at fret 2 instead of finger 1. Eadd9: finger 4 on the D string at fret 4 instead of finger 3'
				}
			]
		}
	],
	cards: [
		textCard(
			'no-third',
			'What does a sus chord leave out?',
			'The third. A fourth takes its place in sus4 and a second in sus2, so the chord is neither major nor minor.'
		),
		textCard(
			'suspended',
			'Where does the name sus come from?',
			'Older music held the fourth over from the chord before, then let it fall to the third.'
		),
		textCard(
			'add9-or-9',
			'What sets Cadd9 apart from C9?',
			'Cadd9 has no seventh. It is a C triad with D on top. C9 has the seventh too.'
		),
		textCard('six-chord', 'Which seventh chord has the same four notes as C6?', 'Am7: A, C, E and G.')
	],
	sources: [SOURCES.chordSymbols, SOURCES.suspendedChord, SOURCES.addedToneChord],
	drills: [
		changes(
			'sus-and-add-chords/c-sus',
			'C, Csus2, C, Csus4',
			'The middle note goes down a step, back, then up a half step.',
			66,
			['C', 'Csus2', 'C', 'Csus4'],
			'keys'
		),
		changes(
			'sus-and-add-chords/c-add',
			'C, C6, Cadd9, C',
			'The triad stays down. Add one note on top, then take it off.',
			66,
			['C', 'C6', 'Cadd9', 'C'],
			'keys'
		),
		changes(
			'sus-and-add-chords/d-sus',
			'D, Dsus2, D, Dsus4',
			'Fingers 1 and 3 stay down the whole time.',
			66,
			['D', 'Dsus2', 'D', 'Dsus4'],
			'guitar'
		),
		changes(
			'sus-and-add-chords/a-sus',
			'A, Asus2, A, Asus4',
			'Fingers 1 and 2 stay down the whole time.',
			66,
			['A', 'Asus2', 'A', 'Asus4'],
			'guitar'
		)
	]
});

/** G13 as players voice it: G, B, F, A and E, with the fifth and the eleventh left out. */
export const G13_VOICED = [55, 59, 65, 69, 76];

export const extendedChords: Concept = written({
	id: 'extended-chords',
	title: 'Extended chords',
	aka: ['Ninth, eleventh and thirteenth chords'],
	summary: 'Stack thirds past the seventh, then leave notes out.',
	tags: ['chords', 'harmony'],
	buildsOn: ['seventh-chords', 'sus-and-add-chords'],
	sections: [
		{
			blocks: [
				{
					text: 'Keep stacking thirds past the seventh and you get the extended chords: the ninth, then the eleventh, then the thirteenth. At the thirteenth all seven notes of the scale are in the chord.',
					cites: [1]
				},
				{
					text: 'A 9, 11 or 13 in a chord symbol means every third below it too, seventh included. G9 is G, B, D, F and A, a dominant seventh with a ninth on top. Cmaj9 and Dm9 add a ninth to a major and a minor seventh. A ninth with no seventh is written add9, as in [[sus-and-add-chords]].',
					cites: [2]
				},
				{
					kind: 'example',
					title: 'G7, G9, G13, Cmaj9',
					detail: 'A note added on top each time, then home',
					steps: held([[55, 59, 62, 65], [55, 59, 65, 69], G13_VOICED, [48, 52, 55, 59, 62]]),
					bpm: 66
				}
			]
		},
		{
			heading: 'Which notes to leave out',
			blocks: [
				{
					text: 'A full thirteenth chord has seven notes, and played whole it is a thick blur. Players leave notes out, and the fifth goes first: the root, third and seventh already say what kind of chord it is.',
					cites: [1, 2]
				},
				{
					text: 'In G11 the third, B, sits a half step under the eleventh, C, and the two clash, so the third goes. In G13 the eleventh goes for the same reason and the third stays. What is left of G13 is G, B, F, A and E.'
				},
				{
					kind: 'keyboard',
					from: 55,
					to: 77,
					notes: [
						{ midi: 55, name: 'G', root: true },
						{ midi: 59, name: 'B', says: 'the third' },
						{ midi: 65, name: 'F', says: 'the seventh' },
						{ midi: 69, name: 'A', says: 'the ninth' },
						{ midi: 76, name: 'E', says: 'the thirteenth' }
					],
					caption: 'G13 with the fifth and the eleventh left out: G, B, F, A and E.',
					description:
						'Keys from the G below middle C up to the F an octave and a half above, with G, B, F, A and E marked'
				},
				{ text: 'See which notes the Chords page plays for [[chords?root=G&type=13]] and [[chords?root=G&type=9]].' }
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drills play each chord with the notes players leave out already gone. The first grows one G chord. The other two run ii, V, I and I, vi, ii, V in C with every chord extended.'
				}
			]
		}
	],
	cards: [
		textCard(
			'thirds-below',
			'What does the 9 in G9 say besides the ninth?',
			'Every third below it, seventh included. G9 is G7 with A on top.'
		),
		textCard(
			'fifth-first',
			'Which note do players leave out of an extended chord first, and why?',
			'The fifth. The root, third and seventh already say what kind of chord it is.'
		),
		textCard(
			'eleventh',
			'Why does G11 usually drop its third?',
			'The third, B, sits a half step under the eleventh, C, and the two clash.'
		),
		textCard('thirteenth', 'How many notes are in a full thirteenth chord?', 'Seven: every note of the scale.')
	],
	sources: [SOURCES.extendedChord, SOURCES.chordSymbols],
	drills: [
		changes(
			'extended-chords/g-grows',
			'G7, G9, G11, G13',
			'The root and seventh stay. Listen for the third leaving in G11 and coming back in G13.',
			60,
			['G7', 'G9', 'G11', 'G13'],
			'keys'
		),
		changes(
			'extended-chords/two-five-one',
			'Dm9, G13, Cmaj9 in C',
			'Two, five, one with extensions. Most notes move by a step or stay.',
			60,
			['Dm9', 'G13', 'Cmaj9', 'Cmaj9'],
			'keys'
		),
		changes(
			'extended-chords/one-six-two-five',
			'Cmaj9, Am9, Dm9, G13 in C',
			'I, vi, ii, V with a ninth or a thirteenth on each chord.',
			60,
			['Cmaj9', 'Am9', 'Dm9', 'G13'],
			'keys'
		)
	]
});

/** G, D/F♯, Em and C, as the guitar part draws them and its drill plays them. */
export const WALK_DOWN_IN_G: readonly ChordShape[] = [
	OPEN_CHORDS.G,
	slashDiagram('D/F♯'),
	OPEN_CHORDS.Em,
	OPEN_CHORDS.C
];

export const slashChords: Concept = written({
	id: 'slash-chords',
	title: 'Slash chords',
	aka: ['Slashed chords', 'Compound chords'],
	summary: 'A chord over a bass note you choose: an inversion, or a color.',
	tags: ['chords', 'harmony'],
	buildsOn: ['inversions'],
	sections: [
		{
			blocks: [
				{
					text: 'A slash chord names a chord, then the note to play under it. C/E is a C major chord with E as its lowest note. The slash does not mean or.',
					cites: [1, 2]
				},
				{
					kind: 'keyboard',
					from: 48,
					to: 72,
					notes: [
						{ midi: 52, name: 'E', says: 'the bass note' },
						{ midi: 60, name: 'C', root: true },
						{ midi: 64, name: 'E' },
						{ midi: 67, name: 'G' }
					],
					caption: 'C/E: E in the bass, a C chord above.',
					description: 'Two octaves of keys from the C below middle C, with a low E and then C, E and G above middle C'
				},
				{
					text: 'When the bass is a note of the chord, the slash chord is an inversion written out. C/E is C in first inversion and C/G is C in second, as in [[inversions]]. See C major on the Chords page: [[chords?root=C&type=major]].',
					cites: [1]
				},
				{
					text: 'Inversions let the bass walk by step while the chords above it barely move. C, G/B, Am, C/G walks the bass down C, B, A, G. In G, the walk G, D/F♯, Em does the same.',
					cites: [1]
				},
				{
					kind: 'example',
					title: 'C, G/B, Am, C/G',
					detail: 'The bass walks down by step',
					steps: held([
						[48, 60, 64, 67],
						[47, 59, 62, 67],
						[45, 60, 64, 69],
						[43, 60, 64, 67]
					]),
					bpm: 72
				}
			]
		},
		{
			heading: 'A bass from outside the chord',
			blocks: [
				{
					text: 'The bass can also be a note the chord does not have, and then it adds a color of its own. F/G, an F chord over G, holds most of a G11 and is easier to read. Writers pick a slash chord over a longer symbol for just that reason.',
					cites: [2]
				},
				{
					text: 'Holding one bass note while the chords change above it is called a pedal. C, B♭/C, F/C, C keeps C in the bass under three different chords.'
				},
				{
					kind: 'example',
					title: 'C, B♭/C, F/C, C',
					detail: 'One bass note under changing chords',
					steps: held([
						[48, 60, 64, 67],
						[48, 58, 62, 65],
						[48, 57, 60, 65],
						[48, 60, 64, 67]
					]),
					bpm: 72
				}
			]
		}
	],
	keys: [
		{
			blocks: [
				{
					text: 'The drills put each bass note below the chord. Play it with the lowest finger, or with the left hand, and keep the chord above it as still as you can.'
				},
				{
					text: 'The last two drills give the bass note to the left hand: the note after the slash, or the root when there is none. The right hand plays only the chord.'
				},
				handsFigure(
					47,
					72,
					[
						[47, 'B', 'L'],
						[59, 'B', 'R'],
						[62, 'D', 'R'],
						[67, 'G', 'R']
					],
					'G/B: B in the left hand, G in the right with B at the bottom.',
					'Keys from the B below the C below middle C up to the C above middle C. The left hand has the low B, and the right hand B, D and G from the B below middle C'
				)
			]
		}
	],
	guitar: [
		{
			blocks: [
				{
					text: 'The drill walks G, D/F♯, Em, C. For D/F♯, keep the D shape and fret the low E string at fret 2. The A string stays silent.'
				},
				{
					kind: 'chords',
					chords: WALK_DOWN_IN_G,
					note: 'The bass walks G, F♯, E, then C.',
					caption: 'G, D/F♯, Em and C.',
					description:
						'Four chord diagrams. G: all six strings. D/F♯: the low E string at fret 2, the A string silent, then the D shape on the top four strings. Em: all six strings. C: the low E string silent'
				}
			]
		}
	],
	cards: [
		textCard(
			'bass-note',
			'What does the note after the slash mean?',
			'The bass note. C/E is a C chord with E as its lowest note. The slash does not mean or.'
		),
		textCard(
			'inversion',
			'When is a slash chord an inversion?',
			'When the bass note is a note of the chord. C/E is C in first inversion and C/G is C in second.'
		),
		textCard(
			'walking-bass',
			'What does the bass do in C, G/B, Am, C/G?',
			'It walks down by step, C, B, A, G, while the chords above it barely move.'
		),
		textCard('color', 'Why write F/G and not G11?', 'F/G holds most of a G11 and is easier to read.')
	],
	sources: [SOURCES.slashChord, SOURCES.chordSymbols],
	drills: [
		changes(
			'slash-chords/walk-down-c',
			'C, G/B, Am, C/G',
			'The bass walks down C, B, A, G. The chords above hardly move.',
			66,
			['C', 'G/B', 'Am', 'C/G'],
			'keys'
		),
		changes(
			'slash-chords/pedal-c',
			'C, B♭/C, F/C, C',
			'C stays in the bass. Only the chords above it change.',
			66,
			['C', 'B♭/C', 'F/C', 'C'],
			'keys'
		),
		bothHands(changes('', '', '', 60, ['C', 'G/B', 'Am', 'C/G'], 'keys'), {
			id: 'slash-chords/walk-down-c-over-roots',
			title: 'C, G/B, Am, C/G, over roots',
			note: 'The left hand walks C, B, A, G down from the C below middle C. The right hand plays only the chords.',
			left: 'roots'
		}),
		bothHands(changes('', '', '', 60, ['C', 'B♭/C', 'F/C', 'C'], 'keys'), {
			id: 'slash-chords/pedal-c-over-roots',
			title: 'C, B♭/C, F/C, C, over roots',
			note: 'The left hand holds C under every chord. Only the right hand moves.',
			left: 'roots'
		}),
		changes(
			'slash-chords/walk-down-g',
			'G, D/F♯, Em, C',
			'The bass walks G, F♯, E down to C.',
			66,
			['G', 'D/F♯', 'Em', 'C'],
			'guitar'
		)
	]
});
