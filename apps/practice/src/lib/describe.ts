import { buildDrill } from '@fc/drills';
import { KEY_NAMES, SCALES } from '@fc/theory';
import type { Lesson, LessonDrill, TrackId } from './lessons';
import type { Instrument } from './progress';

/** Times through a drill that one sitting is assumed to take, for estimating minutes. */
const TAKES_PER_SITTING = 5;
const COUNT_IN_BEATS = 4;

const SHORT_SCALE: Partial<Record<keyof typeof SCALES, string>> = { major: 'major', minor: 'minor' };

/** What a drill is in and how fast, such as `A minor · 72 bpm`, `Em, Am · 60 bpm`, `Tab · 80 bpm`, `Find the note · 60 bpm` or `Pad · 84 bpm`. */
export const drillMeta = (drill: LessonDrill): string => {
	const { settings } = drill;
	if (settings.type === 'rhythm') return `Pad · ${drill.bpm} bpm`;
	if (settings.type === 'tab') return `Tab · ${drill.bpm} bpm`;
	if (settings.type === 'find') return `Find the note · ${drill.bpm} bpm`;
	if (settings.type === 'ear') return 'By ear';
	if (settings.type === 'changes') {
		const chords = buildDrill(settings).events.slice(0, settings.chords.length);
		return `${chords.map((event) => event.label).join(', ')} · ${drill.bpm} bpm`;
	}
	const scale = SHORT_SCALE[settings.scale] ?? SCALES[settings.scale].name.toLowerCase();
	return `${KEY_NAMES[settings.key]} ${scale} · ${drill.bpm} bpm`;
};

/** Seconds one take of a drill lasts at its suggested tempo, count-in included. */
export const takeSeconds = (drill: LessonDrill): number =>
	((buildDrill(drill.settings).totalBeats + COUNT_IN_BEATS) * 60) / drill.bpm;

/** Roughly how many minutes a set of drills takes, allowing a few takes of each. Never less than one. */
export const practiceMinutes = (drills: readonly LessonDrill[]): number =>
	Math.max(1, Math.round((drills.reduce((sum, drill) => sum + takeSeconds(drill), 0) * TAKES_PER_SITTING) / 60));

/** A score from 0 to 1 as a whole percentage, such as `78%`. */
export const formatScore = (score: number): string => `${Math.round(score * 100)}%`;

/** The instruments a lesson's drills are for, in the order they first appear. */
export const lessonInstruments = (lesson: Lesson): Instrument[] => [
	...new Set(lesson.drills.map((drill) => drill.instrument))
];

/** The instrument a track's pages show: guitar for both guitar tracks, the pad for drums and keys for keys. */
export const trackInstrument = (track: TrackId): Instrument => {
	if (track === 'drums') return 'pad';
	return track === 'keys' ? 'keys' : 'guitar';
};

/** `about 1 minute` or `about 12 minutes`. */
export const aboutMinutes = (drills: readonly LessonDrill[]): string => {
	const minutes = practiceMinutes(drills);
	return `about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
};

/** `1 drill` or `3 drills`. */
export const countDrills = (count: number): string => `${count} ${count === 1 ? 'drill' : 'drills'}`;

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** `one track` or `four tracks`, in words up to ten. */
export const countTracks = (count: number): string => `${WORDS[count] ?? count} ${count === 1 ? 'track' : 'tracks'}`;
