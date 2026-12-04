import type { Source } from './types';

const OMT = 'Open Music Theory, version 2';
const omt = (title: string, author: string | undefined, slug: string): Source => ({
	title,
	...(author ? { author } : {}),
	publisher: OMT,
	url: `https://viva.pressbooks.pub/openmusictheory/${slug}/`
});

/** Open Music Theory is free to read and licensed CC BY-SA 4.0. The lessons restate its ideas in their own words. */
export const SOURCES = {
	sequences: omt('Diatonic Sequences in Middles', 'John Peterson', 'chapter/diatonic-sequences'),
	embellishingTones: omt('Embellishing Tones', 'John Peterson', 'chapter/embellishing-tones'),
	majorScales: omt(
		'Major Scales, Scale Degrees, and Key Signatures',
		'Chelsey Hamm and Bryn Hughes',
		'chapter/major-scales'
	),
	minorScales: omt(
		'Minor Scales, Scale Degrees, and Key Signatures',
		'Chelsey Hamm and Bryn Hughes',
		'chapter/minor-scales'
	),
	modes: omt(
		'Introduction to Diatonic Modes and the Chromatic Scale',
		'Chelsey Hamm',
		'chapter/intro-to-diatonic-modes-and-the-chromatic-scale'
	),
	diatonicModes: omt('Diatonic Modes', 'Mark Gotham and Megan Lavengood', 'chapter/diatonic-modes'),
	pentatonic: omt('Pentatonic Harmony', 'Bryn Hughes', 'chapter/pentatonic-harmony'),
	romanNumerals: omt('Roman Numerals', undefined, 'chapter/roman-numerals'),
	seventhChords: omt('Seventh Chords', undefined, 'chapter/seventh-chords'),
	fourChordSchemas: omt('Four-Chord Schemas', 'Bryn Hughes and Megan Lavengood', 'chapter/4-chord-schemas'),
	glossary: omt('Glossary', undefined, 'back-matter/glossary'),
	popRhythm: omt(
		'Rhythm and Meter in Pop Music',
		'Bryn Hughes, Kris Shaffer and Megan Lavengood',
		'chapter/rhythm-and-meter-in-pop-music'
	),
	rudiments: {
		title: 'PAS International Drum Rudiments',
		publisher: 'Percussive Arts Society',
		url: 'https://pas.org/resources/rudiments'
	},
	warmups: {
		title: '3 Drumline-Inspired Warm-ups',
		publisher: 'Drumeo',
		url: 'https://www.drumeo.com/beat/3-drumline-inspired-warmups/'
	}
} satisfies Record<string, Source>;
