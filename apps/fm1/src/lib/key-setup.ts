import { writePitch } from './next-line';
import { KEY_COUNT, type NoteMap, STOCK_NOTE_MAP } from './note-map';

/** How far the presses of Set up keys have come: the lowest key, the highest key, then the lowest key after OCT +. */
export type KeySetup = {
	readonly step: 1 | 2 | 3 | 'done';
	/** The device the first press came from. Only its notes count after that. */
	readonly device?: string;
	/** The note of the lowest key. */
	readonly lowest?: number;
	/** Why the last press was not taken. */
	readonly problem?: string;
	/** What the page learned, once it is done. */
	readonly map?: NoteMap;
};

export const NEW_SETUP: KeySetup = { step: 1 };

const SPAN = KEY_COUNT - 1;
const OCTAVE = 12;

/** Takes a note from a device as the press that the current step asks for. */
export function hearKey(setup: KeySetup, pitch: number, device: string): KeySetup {
	const { step, lowest } = setup;
	if (step === 'done') return setup;
	if (step === 1 || lowest === undefined) return { step: 2, device, lowest: pitch };
	if (device !== setup.device) return setup;

	const highest = lowest + SPAN;
	if (step === 2) {
		if (pitch === highest) return { step: 3, device, lowest };
		// A press can arrive twice, such as when the FM-1 shows up as two ports with one name.
		if (pitch === lowest) return setup;
		return {
			...setup,
			problem: `Heard ${writePitch(pitch)}, but the highest key should send ${writePitch(highest)}. Press it again. If it sends the same note, press Start again, and turn off any scale on the FM-1.`
		};
	}

	if (pitch === highest) return setup;
	const octaveStep = pitch - lowest;
	if (octaveStep === 0 || octaveStep === OCTAVE) {
		const { octavePresses } = STOCK_NOTE_MAP;
		return { step: 'done', device, lowest, map: { lowestNote: lowest, octaveStep, octavePresses } };
	}
	return {
		...setup,
		problem: `Heard ${writePitch(pitch)}, but the lowest key should send ${writePitch(lowest + OCTAVE)} now, or still ${writePitch(lowest)}. Check that only one OCT light is on, then press the lowest key.`
	};
}
