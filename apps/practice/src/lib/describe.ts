import { buildDrill } from '@fc/drills';
import { KEY_NAMES, SCALES } from '@fc/theory';
import type { LessonDrill } from './concepts/content';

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

/** A score from 0 to 1 as a whole percentage, such as `78%`. */
export const formatScore = (score: number): string => `${Math.round(score * 100)}%`;

/** `1 drill` or `3 drills`. */
export const countDrills = (count: number): string => `${count} ${count === 1 ? 'drill' : 'drills'}`;
