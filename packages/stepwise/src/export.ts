import { pitchClass } from '@fc/theory';
import { BAR, type Grid, strudelTonic } from './grid';
import { chordName, echoLevel, echoSeconds, filterHz, PAD_FILTER, padNotes, type Song } from './song';

const NOTE_NAMES = ['c', 'db', 'd', 'eb', 'e', 'f', 'gb', 'g', 'ab', 'a', 'bb', 'b'] as const;

/** A MIDI note as Strudel reads it, such as `a3` for 57. */
const noteName = (midi: number): string => NOTE_NAMES[pitchClass(midi)] + (Math.floor(midi / 12) - 1);

/**
 * The grid as mini-notation for `n()`: one entry per step, a row number counted from 0, `~` for an
 * empty step and `[a,b]` for a chord, in groups of four steps.
 */
export const gridNotation = (grid: Grid): string => {
	const steps = grid.cells.map((rows) =>
		rows.length === 0 ? '~' : rows.length === 1 ? String(rows[0]) : `[${rows.join(',')}]`
	);
	const groups: string[] = [];
	for (let i = 0; i < steps.length; i += 4) groups.push(steps.slice(i, i + 4).join(' '));
	return groups.join('  ');
};

/**
 * The song as Strudel code: one named pattern per part, stacked on the last line. Notes and timing
 * match {@link eventsAt}. Levels and tone are close to the Web Audio player's, not the same.
 */
export const toStrudel = ({ grid, sound }: Song): string => {
	const { layers, progression } = sound;
	const scale = (octave: number) => `"${strudelTonic(grid.key.tonic, octave)}:${grid.key.scale}"`;
	const span = grid.steps === BAR ? '' : `.slow(${grid.steps}/${BAR})`;
	const chords = progression.map((chord) => chordName(grid, chord)).join(' ');
	const lines = [
		`// stepwise: ${chords} at ${sound.bpm} bpm, ${grid.steps} steps`,
		`setcpm(${sound.bpm}/4)`,
		'',
		`const grid = "${gridNotation(grid)}"`,
		'',
		`const lead = n(grid)${span}.scale(${scale(3)})`,
		`  .s("supersaw").decay(.3).sustain(0).lpf(${Math.round(filterHz(sound.filter))})`,
		`  .delay(${echoLevel(sound.echo).toFixed(2)}).delaytime(${echoSeconds(sound.bpm).toFixed(3)}).delayfeedback(.45).room(.5)`
	];
	const parts = ['lead'];

	if (layers.shimmer) {
		lines.push(
			'',
			`const shimmer = n(grid)${span}.scale(${scale(4)})`,
			'  .s("triangle").decay(.3).sustain(0).gain(.4).room(.6)'
		);
		parts.push('shimmer');
	}
	if (layers.bass) {
		const roots = progression.map((chord) => noteName(padNotes(grid, chord)[0] - 12)).join(' ');
		lines.push(
			'',
			`const bass = note("<${roots}>").struct("[~ x x x]*4")`,
			'  .s("sawtooth").lpf(500).decay(.12).sustain(0)'
		);
		parts.push('bass');
	}
	if (layers.pad) {
		const voiced = progression.map((chord) => `[${padNotes(grid, chord).map(noteName).join(',')}]`).join(' ');
		lines.push(
			'',
			`const pad = note("<${voiced}>")`,
			`  .s("supersaw").lpf(${Math.round(filterHz(sound.filter) * PAD_FILTER)}).attack(.05).gain(.3).room(.6)`
		);
		parts.push('pad');
	}
	const drums = [
		layers.kick && 's("bd*4")',
		layers.clap && 's("~ cp ~ cp")',
		layers.hats && 's("[hh hh ~ hh]*4").gain(.2)',
		layers.hats && 's("[~ ~ oh ~]*4").gain(.4)'
	].filter((line) => line !== false);
	if (drums.length > 0) {
		lines.push('', 'const drums = stack(', drums.map((line) => `  ${line}`).join(',\n'), ').bank("RolandTR909")');
		parts.push('drums');
	}

	lines.push('', `stack(${parts.join(', ')})`);
	return lines.join('\n');
};
