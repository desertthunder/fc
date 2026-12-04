import type { SampleSource, SoundSource } from '@fc/audio';
import raw from './samples.json';

/** One set of recordings from the Tonejs/audio repository, with what its licence asks us to say. */
export type SampleCollection = {
	id: string;
	/** The folder of the repository the files are in. */
	folder: string;
	title: string;
	author: string;
	license: string;
	licenseUrl: string;
	source: string;
	usedFor: string;
	/** What the app does to the recordings. The licence asks for changes to be stated. */
	changes: string;
	/** Every file the app ships from this collection. */
	files: string[];
	/** Named one-shot sounds, with the silence to skip at the start of each file and the level to play it at. */
	sounds: Record<string, { file: string; offset: number; gain: number }>;
};

// The JSON's own type is narrower than this, one shape per collection, so it is widened once here.
const manifest = raw as unknown as { repository: string; submodule: string; collections: SampleCollection[] };

/** Where the files come from. */
export const SAMPLE_REPOSITORY = manifest.repository;
export const SAMPLE_COLLECTIONS: readonly SampleCollection[] = manifest.collections;

const PITCH: Record<string, number> = { C: 0, Ds: 3, Fs: 6, A: 9 };
/** A recording reaches this many semitones either side of its own note. */
const REACH = 2;

/**
 * The MIDI note of a sample file, from its name. `s` stands for sharp.
 *
 * @example sampleMidi('Ds4.mp3') // 63
 */
export const sampleMidi = (file: string): number | null => {
	const match = /^([A-G]s?)(\d)\.mp3$/.exec(file);
	const pitch = match ? PITCH[match[1]] : undefined;
	return match && pitch !== undefined ? (Number(match[2]) + 1) * 12 + pitch : null;
};

/**
 * The piano recordings needed to play every note from `from` to `to`, so a drill only downloads its own range.
 *
 * @param root The address of the app's home page, ending in a slash.
 */
export const pianoSamples = (from: number, to: number, root = '/'): SampleSource[] => {
	const piano = manifest.collections.find((collection) => collection.id === 'salamander');
	return (piano?.files ?? []).flatMap((file) => {
		const midi = sampleMidi(file);
		if (midi === null || midi < from - REACH || midi > to + REACH) return [];
		return [{ midi, url: `${root}samples/${piano?.id}/${file}` }];
	});
};

/** The names of the pad sounds: one for each hand and one for the foot. */
export type PadSound = 'hit-left' | 'hit-right' | 'foot';

/**
 * Every named one-shot sound in the manifest, ready for the audio engine.
 *
 * @param root The address of the app's home page, ending in a slash.
 */
export const namedSounds = (root = '/'): SoundSource[] =>
	manifest.collections.flatMap((collection) =>
		Object.entries(collection.sounds).map(([name, sound]) => ({
			name,
			url: `${root}samples/${collection.id}/${sound.file}`,
			offset: sound.offset,
			gain: sound.gain
		}))
	);
