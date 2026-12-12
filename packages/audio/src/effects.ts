import { createControl, type Control } from './automation';

export type EffectsOptions = {
	/** Where the effects send their sound, such as a bus. */
	destination: AudioNode;
};

/**
 * A low-pass filter for a group of sounds. Connect sounds to `input`.
 *
 * Every setting is a `Control`, so it can be set now or ramped on the audio clock.
 */
export type Effects = {
	readonly input: AudioNode;
	/** Low-pass cutoff in hertz. Starts fully open, where the filter passes sound unchanged. */
	readonly cutoff: Control;
	/** Disconnect every node, so the effects can be garbage collected. */
	disconnect(): void;
};

/** The lowest cutoff, well under any note the apps play. */
const CUTOFF_MIN = 20;

export const createEffects = (context: BaseAudioContext, { destination }: EffectsOptions): Effects => {
	const now = () => context.currentTime;
	// At the Nyquist frequency a low-pass filter is a plain pass-through, so an open filter leaves the sound as it is.
	const open = context.sampleRate / 2;

	const input = context.createGain();
	const filter = context.createBiquadFilter();
	filter.type = 'lowpass';
	input.connect(filter);
	filter.connect(destination);

	return {
		input,
		cutoff: createControl({
			param: filter.frequency,
			now,
			initial: open,
			curve: 'exponential',
			min: CUTOFF_MIN,
			max: open
		}),
		disconnect() {
			input.disconnect();
			filter.disconnect();
		}
	};
};
