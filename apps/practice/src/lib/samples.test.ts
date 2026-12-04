import { pickSample } from '@fc/audio';
import { describe, expect, it } from 'vitest';
import { namedSounds, pianoSamples, SAMPLE_COLLECTIONS, sampleMidi } from './samples';

describe('sampleMidi', () => {
	it('reads the note from a file name', () => {
		expect(sampleMidi('A0.mp3')).toBe(21);
		expect(sampleMidi('C4.mp3')).toBe(60);
		expect(sampleMidi('Ds4.mp3')).toBe(63);
		expect(sampleMidi('Fs7.mp3')).toBe(102);
		expect(sampleMidi('README')).toBeNull();
	});
});

describe('the manifest', () => {
	it('gives every collection what a credit needs', () => {
		for (const collection of SAMPLE_COLLECTIONS) {
			for (const field of ['title', 'author', 'license', 'licenseUrl', 'source', 'usedFor', 'changes'] as const) {
				expect(collection[field], `${collection.id}.${field}`).toBeTruthy();
			}
			expect(collection.licenseUrl).toMatch(/^https:\/\//);
		}
	});

	it('lists only piano files that name a note', () => {
		const piano = SAMPLE_COLLECTIONS.find((collection) => collection.id === 'salamander');
		expect(piano?.files.every((file) => sampleMidi(file) !== null)).toBe(true);
	});
});

describe('pianoSamples', () => {
	it('covers every note of a range and nothing far outside it', () => {
		const samples = pianoSamples(48, 72, '/base/');
		const notes = samples.map((sample) => sample.midi);
		for (let midi = 48; midi <= 72; midi++) expect(pickSample(midi, notes), String(midi)).not.toBeNull();
		expect(Math.min(...notes)).toBeGreaterThanOrEqual(46);
		expect(Math.max(...notes)).toBeLessThanOrEqual(74);
		expect(samples[0].url).toMatch(/^\/base\/samples\/salamander\/[A-G]s?\d\.mp3$/);
	});

	it('covers the whole piano', () => {
		const notes = pianoSamples(21, 108).map((sample) => sample.midi);
		for (let midi = 21; midi <= 108; midi++) expect(pickSample(midi, notes), String(midi)).not.toBeNull();
	});
});

describe('namedSounds', () => {
	it('has a sound for each hand and the foot, from files the build copies', () => {
		const sounds = namedSounds('/');
		expect(sounds.map((sound) => sound.name).sort()).toEqual(['foot', 'hit-left', 'hit-right']);
		for (const collection of SAMPLE_COLLECTIONS) {
			for (const sound of Object.values(collection.sounds)) expect(collection.files).toContain(sound.file);
		}
		expect(sounds.every((sound) => (sound.offset ?? 0) >= 0 && (sound.gain ?? 1) > 0)).toBe(true);
		expect(sounds[0].url).toMatch(/^\/samples\/web-audio-samples\/Kit8\//);
	});
});
