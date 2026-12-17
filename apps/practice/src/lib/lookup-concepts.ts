import type { ChordQuality, ProgressionName, ScaleName } from '@fc/theory';
import { chordName, chordSearch, readChord } from './chord-reference';
import { keyName, progressionNumerals, progressionSearch, readProgression } from './progression-reference';
import { readScale, scaleSearch, scaleTitle } from './scale-reference';

/**
 * Concepts the tables below name that are planned but not written yet. A lookup page shows no line for them. Once
 * one is written, its id moves out of here: a test fails while it is in both places.
 */
export const UNWRITTEN: Readonly<Record<string, string>> = {
	'diminished-and-augmented-chords': 'Diminished and augmented chords',
	'sus-and-add-chords': 'Sus and add chords',
	'extended-chords': 'Extended chords',
	'ii-v-i': 'ii V I',
	'twelve-bar-blues': 'Twelve-bar blues',
	'modes-of-harmonic-and-melodic-minor': 'Modes of harmonic and melodic minor',
	'symmetric-scales': 'Symmetric scales'
};

/** The concept that explains each chord type on the Chords page. */
export const CHORD_CONCEPTS: Readonly<Record<ChordQuality, string>> = {
	'': 'triads',
	m: 'triads',
	dim: 'diminished-and-augmented-chords',
	aug: 'diminished-and-augmented-chords',
	sus2: 'sus-and-add-chords',
	sus4: 'sus-and-add-chords',
	'5': 'power-chords',
	maj7: 'seventh-chords',
	'7': 'seventh-chords',
	m7: 'seventh-chords',
	m7b5: 'seventh-chords',
	dim7: 'seventh-chords',
	mMaj7: 'seventh-chords',
	'maj7#5': 'seventh-chords',
	'7#5': 'seventh-chords',
	'6': 'sus-and-add-chords',
	add9: 'sus-and-add-chords',
	'9': 'extended-chords',
	maj9: 'extended-chords',
	m9: 'extended-chords',
	'11': 'extended-chords',
	'13': 'extended-chords',
	'7sus4': 'sus-and-add-chords'
};

/** The concept that explains each progression on the Progressions page. */
export const PROGRESSION_CONCEPTS: Readonly<Record<ProgressionName, string>> = {
	'1564': 'four-chord-progressions',
	'1645': 'four-chord-progressions',
	'1637': 'four-chord-progressions',
	'251': 'ii-v-i',
	'1451': 'four-chord-progressions',
	'6415': 'four-chord-progressions',
	blues: 'twelve-bar-blues'
};

/** The concept that explains each scale on the Scales page. */
export const SCALE_CONCEPTS: Readonly<Record<ScaleName, string>> = {
	major: 'major-scale',
	minor: 'natural-minor',
	dorian: 'modes',
	phrygian: 'modes',
	lydian: 'modes',
	mixolydian: 'modes',
	locrian: 'modes',
	majorPentatonic: 'pentatonic-scales',
	minorPentatonic: 'pentatonic-scales',
	blues: 'blues-scale',
	harmonicMinor: 'harmonic-and-melodic-minor',
	locrianNatural6: 'modes-of-harmonic-and-melodic-minor',
	ionianSharp5: 'modes-of-harmonic-and-melodic-minor',
	dorianSharp4: 'modes-of-harmonic-and-melodic-minor',
	phrygianDominant: 'modes-of-harmonic-and-melodic-minor',
	lydianSharp2: 'modes-of-harmonic-and-melodic-minor',
	ultralocrian: 'modes-of-harmonic-and-melodic-minor',
	melodicMinor: 'harmonic-and-melodic-minor',
	dorianFlat2: 'modes-of-harmonic-and-melodic-minor',
	lydianAugmented: 'modes-of-harmonic-and-melodic-minor',
	lydianDominant: 'modes-of-harmonic-and-melodic-minor',
	mixolydianFlat6: 'modes-of-harmonic-and-melodic-minor',
	locrianNatural2: 'modes-of-harmonic-and-melodic-minor',
	altered: 'modes-of-harmonic-and-melodic-minor',
	wholeTone: 'symmetric-scales',
	halfWholeDiminished: 'symmetric-scales',
	wholeHalfDiminished: 'symmetric-scales',
	chromatic: 'symmetric-scales',
	harmonicMajor: 'modes-of-harmonic-and-melodic-minor',
	doubleHarmonic: 'modes-of-harmonic-and-melodic-minor',
	hungarianMinor: 'modes-of-harmonic-and-melodic-minor'
};

/** The three lookup pages, by the name a link in concept text gives them. */
export const LOOKUP_PAGES = ['chords', 'progressions', 'scales'] as const;

export type LookupPage = (typeof LOOKUP_PAGES)[number];

/** A link from concept text to a lookup page with something picked: the page, its address's search part, and the words shown. */
export type LookupLink = { page: LookupPage; search: string; label: string };

/**
 * What a link such as `[[chords?root=G&type=7]]` opens and says. The search is written back the way the page writes
 * it, so a link that names something the page does not have shows what the page would really open.
 *
 * @example lookupLink('chords', 'root=G&type=7') // { page: 'chords', search: '?root=G&type=7', label: 'G dominant seventh' }
 */
export const lookupLink = (page: LookupPage, query: string): LookupLink => {
	const params = new URLSearchParams(query);
	if (page === 'chords') {
		const chord = readChord(params);
		return { page, search: chordSearch(chord), label: chordName(chord) };
	}
	if (page === 'progressions') {
		const picked = readProgression(params);
		return {
			page,
			search: progressionSearch(picked),
			label: `${progressionNumerals(picked.progression, picked.scale)} in ${keyName(picked)} ${picked.scale}`
		};
	}
	const scale = readScale(params);
	return { page, search: scaleSearch(scale), label: scaleTitle(scale) };
};
