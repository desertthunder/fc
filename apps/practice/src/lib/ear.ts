import type { EarDrill, EarDrillSettings } from '@fc/drills';

/**
 * What a question plays and what to answer, said once above the answers.
 *
 * @example earPrompt({ type: 'ear', kind: 'interval', direction: 'up', answers: [5, 6, 7] })
 * // 'Two notes, going up. Which interval is it?'
 */
export const earPrompt = (settings: EarDrillSettings): string => {
	switch (settings.kind) {
		case 'interval':
			return settings.direction === 'together'
				? 'Two notes at once. Which interval is it?'
				: `Two notes, going ${settings.direction}. Which interval is it?`;
		case 'chord':
			return 'One chord. What type is it?';
		case 'degree':
			return 'Four chords set the key, then one note. Which degree of the scale is it?';
		case 'chordInKey':
			return 'The I chord, then another chord of the key. Which one is it?';
		case 'scale':
			return 'A scale, up and back down. Which scale is it?';
		case 'cadence':
			return 'The I chord, then the two chords that end a phrase. Which cadence is it?';
	}
};

/** The lowest and highest notes a drill's questions play, for loading the piano. */
export const earRange = (drill: EarDrill): [number, number] => {
	const notes = drill.questions.flatMap((question) => question.sounds.flatMap((sound) => sound.midi));
	return [Math.min(...notes), Math.max(...notes)];
};

/**
 * The answer a key press picks: the number keys 1 to 7 press the buttons in order. `undefined` for any other key, or
 * a number with no button.
 */
export const answerForKey = (key: string, choices: readonly { id: string }[]): string | undefined => {
	if (!/^[1-7]$/.test(key)) return undefined;
	return choices[Number(key) - 1]?.id;
};
