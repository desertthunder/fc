import { describe, expect, it } from 'vitest';
import {
	aboutMinutes,
	countDrills,
	countTracks,
	drillMeta,
	formatScore,
	lessonInstruments,
	practiceMinutes,
	takeSeconds,
	trackInstrument
} from './describe';
import { findDrill, findLesson, LESSONS, type LessonDrill, type TrackId } from './lessons';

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
		expect(takeSeconds(tab)).toBe(6);
	});
});

describe('time', () => {
	it('counts the bars of a take and its count-in at the drill tempo', () => {
		// Four bars plus one of count-in is 20 beats; at 80 bpm that is 15 seconds.
		expect(takeSeconds(drill('feeling-the-grid/quarters'))).toBe(15);
	});

	it('estimates minutes for a few takes of each drill, and never says zero', () => {
		expect(practiceMinutes([drill('feeling-the-grid/quarters')])).toBe(1);
		// One take of each adds up to about 78 seconds, and a sitting is five times through.
		expect(practiceMinutes(findLesson('melody-moves')!.drills)).toBe(6);
		expect(aboutMinutes(findLesson('melody-moves')!.drills)).toBe('about 6 minutes');
		expect(aboutMinutes([drill('feeling-the-grid/quarters')])).toBe('about 1 minute');
		expect(practiceMinutes([])).toBe(1);
	});
});

describe('small formats', () => {
	it('shows a score as a whole percentage', () => {
		expect(formatScore(0.784)).toBe('78%');
		expect(formatScore(1)).toBe('100%');
	});

	it('lists the instruments of a lesson', () => {
		expect(lessonInstruments(findLesson('melody-moves')!)).toEqual(['keys']);
		expect(lessonInstruments(findLesson('flams-and-drags')!)).toEqual(['pad']);
		expect(LESSONS.every((lesson) => lessonInstruments(lesson).length === 1)).toBe(true);
	});

	it('counts drills in words', () => {
		expect(countDrills(1)).toBe('1 drill');
		expect(countDrills(4)).toBe('4 drills');
	});
});

describe('countTracks', () => {
	it('counts tracks in words', () => {
		expect(countTracks(1)).toBe('one track');
		expect(countTracks(2)).toBe('two tracks');
		expect(countTracks(4)).toBe('four tracks');
		expect(countTracks(12)).toBe('12 tracks');
	});
});

describe('trackInstrument', () => {
	it('shows guitar on both guitar tracks, the pad on drums and keys on keys', () => {
		const tracks: TrackId[] = ['keys', 'drums', 'guitar-playing', 'guitar-concepts'];
		expect(tracks.map(trackInstrument)).toEqual(['keys', 'pad', 'guitar', 'guitar']);
	});
});
