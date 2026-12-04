import { createAudioEngine } from '@fc/audio';
import { pianoSamples } from './samples';

export const engine = createAudioEngine();

/**
 * Load the recorded piano for a range of keys. Call it when a page with a keyboard opens: the files download
 * straight away and are ready soon after the first click, tap or key press. Until then, and if a file fails,
 * notes use the synth.
 *
 * @param root The address of the app's home page, from `resolve('/')`, which the sample files sit under.
 */
export const loadPiano = (from: number, to: number, root: string): Promise<void> =>
	engine.loadSamples(pianoSamples(from, to, root));

/** Settle after `ms` at the latest, so a slow download delays a take by a moment and never blocks it. */
export const within = (ms: number, work: Promise<unknown>): Promise<void> =>
	Promise.race([work.then(() => undefined), new Promise<void>((done) => setTimeout(done, ms))]);
