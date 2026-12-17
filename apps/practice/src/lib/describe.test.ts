import { describe, expect, it } from 'vitest';
import { countDrills, drillMeta, formatScore } from './describe';
import { findDrill } from './concepts';
import type { LessonDrill } from './concepts/content';

const drill = (id: string) => findDrill(id)!;

describe('drillMeta', () => {
	it('names the key, scale and tempo', () => {
		expect(drillMeta(drill('melody-moves/sequence-down'))).toBe('A minor · 72 bpm');
		expect(drillMeta(drill('major-scale/g-one-octave'))).toBe('G major · 72 bpm');
		expect(drillMeta(drill('modes/d-dorian'))).toBe('D dorian · 72 bpm');
		expect(drillMeta(drill('minor-scales/harmonic'))).toBe('A harmonic minor · 66 bpm');
	});

	it('says pad for rhythm drills', () => {
		expect(drillMeta(drill('feeling-the-grid/tresillo'))).toBe('Pad · 84 bpm');
	});

	it('lists the chords of a chord changes drill once', () => {
		const changes = {
			...drill('feeling-the-grid/tresillo'),
			bpm: 60,
			settings: { type: 'changes', chords: [{ chord: 'Em' }, { chord: 'Bb', bars: 2 }] }
		} as const;
		expect(drillMeta(changes)).toBe('Em, B♭ · 60 bpm');
	});

	it('says tab for tab drills', () => {
		const tab: LessonDrill = {
			id: 'picking/open-strings',
			title: 'Open strings',
			note: 'Alternate down and up.',
			instrument: 'guitar',
			bpm: 80,
			settings: {
				type: 'tab',
				instrument: 'guitar',
				notes: [
					{ string: 6, fret: 0, stroke: 'down' },
					{ string: 5, fret: 0, stroke: 'up' }
				]
			}
		};
		expect(drillMeta(tab)).toBe('Tab · 80 bpm');
	});
});

describe('small formats', () => {
	it('shows a score as a whole percentage', () => {
		expect(formatScore(0.784)).toBe('78%');
		expect(formatScore(1)).toBe('100%');
	});

	it('counts drills in words', () => {
		expect(countDrills(1)).toBe('1 drill');
		expect(countDrills(4)).toBe('4 drills');
	});
});
