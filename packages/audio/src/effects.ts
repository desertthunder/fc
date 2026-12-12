import { createControl, type Control } from './automation';
import { secondsPerBeat, TEMPO_MIN } from './clock';

export type EffectsOptions = {
	/** Where the effects send their sound, such as a bus. */
	destination: AudioNode;
	/** The tempo the echo follows, in beats per minute. Defaults to 120. */
	tempo?: number;
	/** The echo's length in beats. Defaults to 0.75, a dotted eighth. */
	echoBeats?: number;
};

/**
 * A low-pass filter for a group of sounds, followed by an echo send and a reverb send. Connect sounds to `input`.
 *
 * Every setting is a `Control`, so it can be set now or ramped on the audio clock. The sends take the filtered
 * sound, so closing the filter darkens the echoes and the reverb too.
 */
export type Effects = {
	readonly input: AudioNode;
	/** Low-pass cutoff in hertz. Starts fully open, where the filter passes sound unchanged. */
	readonly cutoff: Control;
	/** How much goes to the echo, from 0 to 1. Starts at 0. */
	readonly echo: Control;
	/**
	 * How much of each echo comes back as the next one, from 0 to 0.9. Starts at 0.35. The first echo lands on time,
	 * but Chrome delays each repeat after it by one render quantum, 128 samples, as it does for any delay in a loop.
	 */
	readonly feedback: Control;
	/** How much goes to the reverb, from 0 to 1. Starts at 0. */
	readonly reverb: Control;
	/** Make the echo follow a new tempo from an audio time, or now. The echo time jumps rather than glides. */
	tempo(bpm: number, time?: number): void;
	/** Disconnect every node, so the effects can be garbage collected. */
	disconnect(): void;
};

/** The lowest cutoff, well under any note the apps play. */
const CUTOFF_MIN = 20;
/** Below 1, so the echoes always die away. */
const FEEDBACK_MAX = 0.9;
const REVERB_SECONDS = 2.4;
/** How fast the reverb tail falls: a higher power makes a smaller room. */
const REVERB_DECAY = 3;

/** A decaying burst of stereo noise to convolve with, from a fixed seed so every render sounds the same. */
const reverbResponse = (context: BaseAudioContext) => {
	const length = Math.round(REVERB_SECONDS * context.sampleRate);
	const response = context.createBuffer(2, length, context.sampleRate);
	let seed = 1;
	for (let channel = 0; channel < 2; channel++) {
		const samples = response.getChannelData(channel);
		for (let i = 0; i < length; i++) {
			seed = (seed * 16_807) % 2_147_483_647;
			samples[i] = ((seed / 2_147_483_647) * 2 - 1) * (1 - i / length) ** REVERB_DECAY;
		}
	}
	return response;
};

export const createEffects = (
	context: BaseAudioContext,
	{ destination, tempo = 120, echoBeats = 0.75 }: EffectsOptions
): Effects => {
	const now = () => context.currentTime;
	// At the Nyquist frequency a low-pass filter is a plain pass-through, so an open filter leaves the sound as it is.
	const open = context.sampleRate / 2;

	const input = context.createGain();
	const filter = context.createBiquadFilter();
	filter.type = 'lowpass';
	input.connect(filter);
	filter.connect(destination);

	const echoSend = context.createGain();
	const delay = context.createDelay(secondsPerBeat(TEMPO_MIN) * echoBeats);
	const echoReturn = context.createGain();
	filter.connect(echoSend);
	echoSend.connect(delay);
	delay.connect(echoReturn);
	echoReturn.connect(delay);
	delay.connect(destination);

	const reverbSend = context.createGain();
	const convolver = context.createConvolver();
	convolver.buffer = reverbResponse(context);
	filter.connect(reverbSend);
	reverbSend.connect(convolver);
	convolver.connect(destination);

	const echoTime = (bpm: number) => secondsPerBeat(Math.max(bpm, TEMPO_MIN)) * echoBeats;
	const delayTime = createControl({
		param: delay.delayTime,
		now,
		initial: echoTime(tempo),
		curve: 'linear',
		min: 0,
		max: echoTime(TEMPO_MIN)
	});
	const send = (param: AudioParam, initial: number, max: number) =>
		createControl({ param, now, initial, curve: 'linear', min: 0, max });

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
		echo: send(echoSend.gain, 0, 1),
		feedback: send(echoReturn.gain, 0.35, FEEDBACK_MAX),
		reverb: send(reverbSend.gain, 0, 1),
		tempo: (bpm, time) => delayTime.set(echoTime(bpm), time),
		disconnect() {
			for (const node of [input, filter, echoSend, delay, echoReturn, reverbSend, convolver]) node.disconnect();
		}
	};
};
