import type { BarLoop } from './passage';
import type { Mode } from './play-check';
import { listParts, type Part, proposePart } from './song-parts';
import type { PagePlays } from './song-player.svelte';
import type { Timeline } from './song-timeline';

/** What the player sets on the Play along page. */
export type PlaySettings = {
	/** Play along and Wait for me need a linked FM-1. Without one, the song runs as in Listen. */
	mode: Mode;
	part: Part;
	plays: PagePlays;
	/** In percent of the song's speed. */
	speed: number;
	loop: BarLoop | undefined;
	hasCountIn: boolean;
	hasClick: boolean;
	showsOther: boolean;
};

/** The speeds to pick from, in percent. */
export const SPEEDS = { min: 25, max: 150, step: 5 } as const;

const MODES: readonly Mode[] = ['listen', 'along', 'wait'];
const PAGE_PLAYS: readonly PagePlays[] = ['everything', 'other', 'nothing'];

/** How a song starts the first time it is opened. */
export const startSettings = (timeline: Timeline): PlaySettings => ({
	mode: 'listen',
	part: proposePart(timeline),
	plays: 'everything',
	speed: 100,
	loop: undefined,
	hasCountIn: true,
	hasClick: false,
	showsOther: true
});

const isSpeed = (value: unknown): value is number =>
	typeof value === 'number' && value >= SPEEDS.min && value <= SPEEDS.max && value % SPEEDS.step === 0;

function readLoop(saved: unknown, barCount: number): BarLoop | undefined {
	const { from, to } = (saved ?? {}) as Partial<Record<keyof BarLoop, unknown>>;
	const isLoop = Number.isInteger(from) && Number.isInteger(to);
	const loop = { from: Number(from), to: Number(to) };
	return isLoop && loop.from >= 1 && loop.from <= loop.to && loop.to <= barCount ? loop : undefined;
}

/** Reads the settings kept for a song. One that is missing, or that does not fit the song, is as at the start. */
export function readSettings(saved: unknown, timeline: Timeline): PlaySettings {
	const start = startSettings(timeline);
	const settings = (saved ?? {}) as Partial<Record<keyof PlaySettings, unknown>>;
	const readSwitch = (name: 'hasCountIn' | 'hasClick' | 'showsOther'): boolean => {
		const value = settings[name];
		return typeof value === 'boolean' ? value : start[name];
	};
	return {
		mode: MODES.find((mode) => mode === settings.mode) ?? start.mode,
		part: listParts(timeline).find(({ value }) => value === settings.part)?.value ?? start.part,
		plays: PAGE_PLAYS.find((plays) => plays === settings.plays) ?? start.plays,
		speed: isSpeed(settings.speed) ? settings.speed : start.speed,
		loop: readLoop(settings.loop, timeline.bars.length),
		hasCountIn: readSwitch('hasCountIn'),
		hasClick: readSwitch('hasClick'),
		showsOther: readSwitch('showsOther')
	};
}

/** How many bars a new loop has. */
const LOOP_BARS = 4;

/** The loop after another first bar is picked. It keeps its last bar when that still comes after the first. */
export const loopFrom = (from: number, loop: BarLoop | undefined, barCount: number): BarLoop => ({
	from,
	to: loop && loop.to >= from ? loop.to : Math.min(from + LOOP_BARS - 1, barCount)
});
