import type { Meter, NoteValueName, RhythmFigure, RhythmValue } from './concepts/content';

/** The meters a rhythm figure draws, with how their counted beats group when a figure does not say. */
export const METERS: Record<Meter, { beats: number; eighths: boolean; groups: readonly number[] }> = {
	'4/4': { beats: 4, eighths: false, groups: [4] },
	'3/4': { beats: 3, eighths: false, groups: [3] },
	'5/4': { beats: 5, eighths: false, groups: [3, 2] },
	'6/8': { beats: 6, eighths: true, groups: [3, 3] },
	'7/8': { beats: 7, eighths: true, groups: [2, 2, 3] }
};

/** The words said after the beat number, one for each step of a beat, by how many steps the beat is split into. */
const COUNT_WORDS: Record<number, readonly string[]> = {
	1: [''],
	2: ['', 'and'],
	3: ['', 'trip', 'let'],
	4: ['', 'e', 'and', 'a']
};

/** What one step is, by the steps in a counted beat: the counted beat is a quarter in x/4 and an eighth in x/8. */
const STEP_NAMES: Record<'quarter' | 'eighth', Partial<Record<number, string>>> = {
	quarter: { 1: 'quarter notes', 2: 'eighth notes', 3: 'triplets', 4: 'sixteenth notes' },
	eighth: { 1: 'eighth notes', 2: 'sixteenth notes' }
};

const HIT = 'x';
const ACCENT = '>';
const REST = '.';

export const meterOf = (figure: RhythmFigure) => METERS[figure.meter ?? '4/4'];

/** Steps each counted beat is split into. Defaults to sixteenths in x/4 and to the eighths themselves in x/8. */
export const splitOf = (figure: RhythmFigure): number => figure.split ?? (meterOf(figure).eighths ? 1 : 4);

export const groupsOf = (figure: RhythmFigure): readonly number[] => figure.groups ?? meterOf(figure).groups;

/** The words counted between beats, after the number, such as `['e', 'and', 'a']`. */
export const countWords = (split: number): readonly string[] => (COUNT_WORDS[split] ?? ['']).slice(1);

/** One step of a bar, as `BeatGrid` takes it. */
export type RhythmStep = { hit: boolean; accent: boolean };

/** A bar's steps as `BeatGrid` takes them. Spaces in the bar's text are only there to make it easy to read. */
export const barSteps = (bar: string): RhythmStep[] =>
	[...bar.replaceAll(/\s/g, '')].map((char) => ({ hit: char !== REST, accent: char === ACCENT }));

/** A run of counted beats drawn as one grid, with the number counted on its first beat. */
export type BeatRun = { firstBeat: number; beats: number; steps: RhythmStep[] };

/** A bar's steps cut into its groups, each with the number counted on its first beat. */
export const barGroups = (figure: RhythmFigure, bar: string): BeatRun[] => {
	const split = splitOf(figure);
	const steps = barSteps(bar);
	let beat = 0;
	return groupsOf(figure).map((beats) => {
		const group = { firstBeat: beat + 1, beats, steps: steps.slice(beat * split, (beat + beats) * split) };
		beat += beats;
		return group;
	});
};

/**
 * A bar's groups laid out in rows of at most `maxSteps` steps, so a bar of sixteenths splits over two rows on a phone
 * rather than squeeze its counts together. A group too long for a row is cut on a beat.
 */
export const barRows = (groups: readonly BeatRun[], split: number, maxSteps: number): BeatRun[][] => {
	const most = Math.max(1, Math.floor(maxSteps / split));
	const pieces = groups.flatMap((group) => {
		const cut: BeatRun[] = [];
		for (let start = 0; start < group.beats; start += most) {
			const beats = Math.min(most, group.beats - start);
			cut.push({
				firstBeat: group.firstBeat + start,
				beats,
				steps: group.steps.slice(start * split, (start + beats) * split)
			});
		}
		return cut;
	});
	const rows: BeatRun[][] = [];
	let used = Infinity;
	for (const piece of pieces) {
		if (used + piece.steps.length > maxSteps) {
			rows.push([]);
			used = 0;
		}
		rows.at(-1)!.push(piece);
		used += piece.steps.length;
	}
	return rows;
};

/** How a step is counted out loud, such as `1`, `2 and`, `3 a` or `1 trip`. */
export const stepCount = (index: number, split: number): string => {
	const word = COUNT_WORDS[split]?.[index % split] ?? '';
	const beat = String(Math.floor(index / split) + 1);
	return word ? `${beat} ${word}` : beat;
};

/** What a rhythm figure says in place of its grid: its description, the meter, then each bar's hits as counts. */
export const describeRhythm = (figure: RhythmFigure): string => {
	const meter = figure.meter ?? '4/4';
	const split = splitOf(figure);
	const groups = groupsOf(figure);
	const unit = STEP_NAMES[meterOf(figure).eighths ? 'eighth' : 'quarter'][split] ?? `${split} steps a beat`;
	const grouped = groups.length > 1 ? `, grouped ${groups.join(' plus ')}` : '';
	const counted = (bar: string) => {
		const hits = barSteps(bar).flatMap((step, s) =>
			step.hit ? [step.accent ? `${stepCount(s, split)} accented` : stepCount(s, split)] : []
		);
		return hits.length > 0 ? hits.join(', ') : 'rest';
	};
	const bars = (figure.bars ?? []).map((bar, b) => {
		const left = figure.left?.[b];
		if (left === undefined) return `Bar ${b + 1}: ${counted(bar)}.`;
		const together = barSteps(bar).flatMap((step, s) =>
			step.hit && barSteps(left)[s]?.hit ? [stepCount(s, split)] : []
		);
		return `Bar ${b + 1}, right hand: ${counted(bar)}. Left hand: ${counted(left)}. Together: ${together.length > 0 ? together.join(', ') : 'never'}.`;
	});
	return [`${figure.description}.`, `${meter} in ${unit}${grouped}.`, ...bars].join(' ');
};

const BEATS: Record<NoteValueName, number> = { whole: 4, half: 2, quarter: 1, eighth: 0.5, sixteenth: 0.25 };
const FRACTIONS: Record<number, string> = { 1: '⅛', 2: '¼', 3: '⅜', 4: '½', 5: '⅝', 6: '¾', 7: '⅞' };

/** How many beats a value lasts, counting a quarter note as one beat. A dot adds half again; a tie adds the next value. */
export const valueBeats = (value: RhythmValue): number =>
	BEATS[value.value] * (value.dotted ? 1.5 : 1) + (value.tiedTo ? valueBeats(value.tiedTo) : 0);

/** `1 beat`, `1½ beats` or `¾ beat`. Lengths are in sixteenths of a beat or coarser, down to a dotted sixteenth. */
export const formatBeats = (beats: number): string => {
	const eighths = Math.round(beats * 8);
	const whole = Math.floor(eighths / 8);
	const part = FRACTIONS[eighths % 8] ?? '';
	const text = whole > 0 ? `${whole}${part}` : part || '0';
	return `${text} ${beats > 1 ? 'beats' : 'beat'}`;
};

/** The name of a value, such as `dotted half note`, `eighth rest` or `half note tied to an eighth note`. */
export const valueName = (value: RhythmValue): string => {
	const name = `${value.dotted ? 'dotted ' : ''}${value.value} ${value.rest ? 'rest' : 'note'}`;
	if (!value.tiedTo) return name;
	const next = valueName(value.tiedTo);
	return `${name} tied to ${/^[aeiou]/.test(next) ? 'an' : 'a'} ${next}`;
};

/** What is wrong with a rhythm figure's data, one line each. */
export const rhythmProblems = (figure: RhythmFigure): string[] => {
	const problems: string[] = [];
	const meter = figure.meter ?? '4/4';
	if (!(meter in METERS)) return [`meter ${meter}`];
	const split = splitOf(figure);
	const groups = groupsOf(figure);
	const { beats, eighths } = meterOf(figure);
	const bars = figure.bars ?? [];
	const values = figure.values ?? [];
	if (bars.length === 0 && values.length === 0) problems.push('no bars and no note values');
	if (!STEP_NAMES[eighths ? 'eighth' : 'quarter'][split]) problems.push(`${split} steps a beat in ${meter}`);
	if (groups.some((group) => !Number.isInteger(group) || group < 1) || groups.reduce((a, b) => a + b, 0) !== beats)
		problems.push(`groups ${groups.join('+')} in ${meter}`);
	const left = figure.left ?? [];
	if (figure.left && left.length !== bars.length)
		problems.push(`${left.length} left-hand bars for ${bars.length} bars`);
	for (const [name, line] of [
		['bar', bars],
		['left-hand bar', left]
	] as const)
		line.forEach((bar, b) => {
			const text = bar.replaceAll(/\s/g, '');
			if (text.length !== beats * split) problems.push(`${name} ${b + 1}: ${text.length} steps, not ${beats * split}`);
			if ([...text].some((char) => char !== HIT && char !== ACCENT && char !== REST))
				problems.push(`${name} ${b + 1}: a step that is not x, > or .`);
		});
	for (const value of values)
		if (value.rest && value.tiedTo) problems.push(`${valueName(value)}: a rest is never tied`);
	return problems;
};
