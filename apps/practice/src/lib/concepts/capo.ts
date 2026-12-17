import type { CagedForm } from '@fc/theory';
import { FASTER_BPM, START_BPM } from './guitar-playing';
import { SOURCES } from './sources';
import { written } from './written';
import type { LessonDrill } from './content';
import type { Concept } from './types';

/** The key G shapes sound in with the capo at frets 1 to 5. */
const CAPO_KEYS = ['A♭', 'A', 'B♭', 'B', 'C'];

/** I V vi IV in G as open chords, lowest string first, as MIDI notes. */
const OPEN_G_D_EM_C = [
	[43, 47, 50, 55, 59, 67],
	[50, 57, 62, 66],
	[40, 47, 52, 55, 59, 64],
	[48, 52, 55, 60, 64]
];

/** The same four shapes with the capo at fret 2: every note two half steps higher, so A, E, F♯m and D. */
const CAPO_2 = OPEN_G_D_EM_C.map((chord) => chord.map((note) => note + 2));

/** A chord changes drill whose chords are each held in the form given with it. */
const inForms = (
	id: string,
	title: string,
	note: string,
	bpm: number,
	chords: readonly (readonly [string, CagedForm?])[]
): LessonDrill => ({
	id,
	title,
	note,
	instrument: 'guitar',
	bpm,
	settings: { type: 'changes', chords: chords.map(([chord, form]) => (form ? { chord, form } : { chord })) }
});

/**
 * With the capo at fret 2, the G, D, Em and C shapes sit on it as the G, D, E and C forms of A, E, F♯m and D. The
 * capo is the barre each form needs, so the drill shows the frets the shapes are played at.
 */
const WITH_CAPO_2 = [
	['A', 'G'],
	['E', 'D'],
	['F♯m', 'E'],
	['D', 'C']
] as const;

export const capoAndMovableShapes: Concept = written({
	id: 'capo-and-movable-shapes',
	title: 'Capo and movable shapes',
	summary: 'Move the open shapes up the neck with a capo, and any barre shape or scale position by its root.',
	tags: ['technique', 'harmony'],
	buildsOn: ['barre-chords', 'chords-in-a-key'],
	sections: [
		{
			blocks: [
				{
					text: 'A capo clamps across every string at one fret and becomes a new nut. The strings get shorter, so every open string sounds higher, and you play in another key with the fingerings you use for open chords.',
					cites: [1]
				},
				{
					text: 'Each fret raises everything by a half step. The shape keeps its name, but the chord you hear moves up. The G shape with the capo at fret 2 sounds as A, the same chord as an open A.',
					cites: [2]
				}
			]
		},
		{
			heading: 'G shapes with a capo',
			blocks: [
				{
					kind: 'table',
					caption: 'The key G shapes sound in at each capo fret.',
					head: ['Capo at fret', 'G shapes sound in'],
					rows: CAPO_KEYS.map((key, i) => [String(i + 1), key])
				},
				{
					text: 'The whole key moves together. In G, I V vi IV is G, D, Em and C. With the capo at fret 2 the same shapes play A, E, F♯m and D, which is I V vi IV in A. In E, I IV V is E, A and B7. With the capo at fret 4, the C, F and G7 shapes play the same chords.',
					cites: [1]
				},
				{
					kind: 'example',
					title: 'I V vi IV in G, open',
					detail: 'G, D, Em and C, two beats each',
					steps: OPEN_G_D_EM_C.map((notes) => ({ beats: 2, notes }))
				},
				{
					kind: 'example',
					title: 'The same shapes, capo at fret 2',
					detail: 'Sounds as A, E, F♯m and D',
					steps: CAPO_2.map((notes) => ({ beats: 2, notes }))
				}
			]
		},
		{
			heading: 'Shapes that move on their own',
			blocks: [
				{
					text: 'A barre chord is a capo you hold with your first finger. The barre does the work of the nut, so the shape above it moves to any fret. Its name comes from its root: the E shape with its root at fret 5 of string 6 is A, and the A shape with its root at fret 5 of string 5 is D.',
					cites: [3]
				},
				{
					text: 'Scale positions move the same way. Put the root of the position on the new root and every other note comes with it. The A minor pentatonic at fret 5 is E minor pentatonic at fret 0 and G minor pentatonic at fret 3.'
				}
			]
		}
	],
	guitar: [
		{
			heading: 'The drills',
			blocks: [
				{
					text: 'All three drills play I V vi IV. The first is in G with open chords. For the second, put the capo at fret 2 and play the same shapes. The drill names the chords you hear, A, E, F♯m and D, and shows each shape at the frets it sits on above the capo.'
				},
				{
					text: 'The third plays A, E, F♯m and D again with no capo, as barre chords. Your first finger is the capo now, and it moves with every chord.'
				}
			]
		}
	],
	sources: [SOURCES.capo, SOURCES.usingACapo, SOURCES.barChord],
	drills: [
		inForms('capo-and-movable-shapes/g-open', 'I V vi IV in G', 'G, D, Em and C as open chords.', START_BPM, [
			['G'],
			['D'],
			['Em'],
			['C']
		]),
		inForms(
			'capo-and-movable-shapes/capo-at-2',
			'Capo at fret 2',
			'The same shapes with the capo at fret 2. They sound as A, E, F♯m and D.',
			START_BPM,
			WITH_CAPO_2
		),
		inForms(
			'capo-and-movable-shapes/a-with-barres',
			'I V vi IV in A, with barres',
			'A and F♯m on string 6, E and D on string 5. Slide the barre to each root.',
			FASTER_BPM,
			[
				['A', 'E'],
				['E', 'A'],
				['F♯m', 'E'],
				['D', 'A']
			]
		)
	]
});
