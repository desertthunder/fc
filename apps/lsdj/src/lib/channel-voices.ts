import { midiToFrequency, type NoiseHit, playNoise } from '@fc/audio';
import type { DrumName, Instrument, InstrumentName, PhraseRow, PitchedChannel } from './lsdj-song';

/** When a row plays, on the audio clock in seconds. */
export type RowTime = { readonly start: number; readonly duration: number };

/** Plays one row of a channel. */
export type ChannelVoice = { playRow(cell: PhraseRow, time: RowTime): void; stop(time: number): void };

type PitchedSound = { readonly wave: OscillatorType; readonly level: number; readonly shift: number };

const PITCHED_SOUNDS: Readonly<Record<PitchedChannel, PitchedSound>> = {
	PU1: { wave: 'square', level: 0.12, shift: 0 },
	PU2: { wave: 'square', level: 0.09, shift: 0 },
	// The wave channel sounds an octave below its note name.
	WAV: { wave: 'triangle', level: 0.35, shift: -12 }
};

const DRUM_SOUNDS: Readonly<Record<DrumName, Omit<NoiseHit, 'time'>>> = {
	KICK: { length: 0.16, filter: 'lowpass', frequency: 180, gain: 3 },
	TOM: { length: 0.22, filter: 'bandpass', frequency: 320, gain: 1.6 },
	SNARE: { length: 0.16, filter: 'bandpass', frequency: 1800, gain: 0.5 },
	HAT: { length: 0.05, filter: 'highpass', frequency: 7000, gain: 0.2 },
	OPEN: { length: 0.3, filter: 'highpass', frequency: 6000, gain: 0.2 }
};

const isDrum = (name: InstrumentName | undefined): name is DrumName => name !== undefined && name in DRUM_SOUNDS;

/** The fade at the end of a note and the attack of the next, in seconds. Without them each note clicks. */
const FADE = 0.004;
/** A held note settles at this part of its level, so that a repeated note is heard as a new one. */
const HELD_LEVEL = 0.6;
const SETTLE = 0.06;

/** The semitones a chord command plays in turn. C47 plays 0, 4, 7 and C70 plays 0, 7. */
const chordTones = (command: string): number[] => {
	const [first = 0, second = 0] = [...command.slice(1)].map((digit) => Number.parseInt(digit, 16));
	if (second > 0) return [0, first, second];
	return first > 0 ? [0, first] : [0];
};

/** One voice that plays a note until the next one starts or a K00 command ends it, as a channel does in LSDj. */
export const createPitchedVoice = (output: AudioNode, channel: PitchedChannel, ticksPerRow: number): ChannelVoice => {
	const { wave, level, shift } = PITCHED_SOUNDS[channel];
	const context = output.context;
	const oscillator = context.createOscillator();
	const envelope = context.createGain();
	oscillator.type = wave;
	envelope.gain.value = 0;
	oscillator.connect(envelope);
	envelope.connect(output);
	oscillator.start();

	let pitch: number | undefined;
	let tones = [0];
	/** Ticks since the note started, which pick the tone of a chord. */
	let ticks = 0;

	const fadeOut = (time: number) => envelope.gain.setTargetAtTime(0, time, FADE / 4);
	const setPitch = (sounding: number, time: number) =>
		oscillator.frequency.setValueAtTime(midiToFrequency(sounding), time);

	return {
		playRow({ pitch: named, command = '' }, { start, duration }) {
			if (command.startsWith('C')) tones = chordTones(command);
			if (named !== undefined) {
				if (pitch !== undefined) fadeOut(start - FADE);
				pitch = named + shift;
				ticks = 0;
				setPitch(pitch, start);
				envelope.gain.setValueAtTime(0, start);
				envelope.gain.linearRampToValueAtTime(level, start + FADE);
				envelope.gain.setTargetAtTime(level * HELD_LEVEL, start + FADE, SETTLE);
			}
			if (command === 'K00') {
				fadeOut(start);
				pitch = undefined;
			}
			if (pitch === undefined || tones.length === 1) return;
			for (let tick = 0; tick < ticksPerRow; tick++, ticks++) {
				// The note's own start has set the first tone.
				if (ticks > 0) setPitch(pitch + (tones[ticks % tones.length] ?? 0), start + (tick * duration) / ticksPerRow);
			}
		},
		stop(time) {
			fadeOut(time - FADE);
			oscillator.stop(time);
		}
	};
};

export const createDrumVoice = (output: AudioNode, instruments: readonly Instrument[]): ChannelVoice => ({
	playRow({ instrument }, { start }) {
		const name = instrument === undefined ? undefined : instruments[instrument]?.name;
		if (isDrum(name)) playNoise(output, { ...DRUM_SOUNDS[name], time: start });
	},
	// Each hit ends by itself.
	stop: () => undefined
});
