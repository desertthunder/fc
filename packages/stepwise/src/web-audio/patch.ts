import {
	createEffects,
	type Effects,
	midiToFrequency,
	playClap,
	playHat,
	playKick,
	playPad,
	type Step
} from '@fc/audio';
import { BAR } from '../grid';
import { echoLevel, filterHz, PAD_FILTER, type Sound, type StepEvent } from '../song';

/**
 * Peak levels of the Web Audio player's voices, set by ear against the artifact the site replaces.
 * The Strudel export does not share them: see `toStrudel`.
 */
export const LEVELS = {
	master: 0.85,
	lead: 0.085,
	/** The shimmer's triangle, against one of the lead's three saws. */
	shimmer: 1.4,
	bass: 0.2,
	pad: 0.15,
	kick: 1,
	clap: 0.2,
	hat: 0.14,
	openHat: 0.13,
	/** How much of the lead and pad reach the reverb. */
	reverb: 0.3,
	/** How far the pad dips under each kick. */
	duck: 0.22
} as const;

const ECHO_FEEDBACK = 0.45;
const LEAD_DECAY = 0.42;
const SILENT = 0.0001;

/**
 * The Stepwise sound: lead and shimmer through a filter with echo and reverb, a pad through a darker
 * filter that ducks under the kick, bass and drums straight to a compressed master.
 */
export type Patch = {
	/** Sound one event of a step. Returns a function that silences it if it has not played yet. */
	play(event: StepEvent, step: Step): () => void;
	/** Follow a new filter, echo and tempo from an audio time. */
	set(sound: Sound, time: number): void;
	/** Sweep the filters up and play a rising noise for `seconds` from `time`. */
	rise(time: number, seconds: number): () => void;
	/** One snare roll hit of a Build, brighter and louder as `progress` goes from 0 to 1. */
	roll(time: number, progress: number): () => void;
	/** The crash and the sub drop at the end of a Build, and the filters back to `sound`. */
	drop(time: number, sound: Sound): () => void;
	/** Let ringing sounds and swept filters settle back to `sound` now. */
	release(sound: Sound): void;
	disconnect(): void;
};

/** White noise, made once for each context. */
const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
const noiseFor = (context: BaseAudioContext) => {
	let buffer = noiseBuffers.get(context);
	if (!buffer) {
		buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
		const samples = buffer.getChannelData(0);
		let seed = 0x5eed;
		for (let i = 0; i < samples.length; i++) {
			seed = (seed * 16_807) % 2_147_483_647;
			samples[i] = (seed / 2_147_483_647) * 2 - 1;
		}
		noiseBuffers.set(context, buffer);
	}
	return buffer;
};

export const createPatch = (context: BaseAudioContext, output: AudioNode, sound: Sound): Patch => {
	const gain = (value: number) => {
		const node = context.createGain();
		node.gain.value = value;
		return node;
	};

	const compressor = context.createDynamicsCompressor();
	compressor.threshold.value = -12;
	compressor.ratio.value = 4;
	compressor.knee.value = 8;
	compressor.connect(output);
	const master = gain(LEVELS.master);
	master.connect(compressor);

	const lead: Effects = createEffects(context, { destination: master, tempo: sound.bpm });
	lead.feedback.set(ECHO_FEEDBACK);
	lead.reverb.set(LEVELS.reverb);
	const duck = gain(1);
	duck.connect(master);
	const pad: Effects = createEffects(context, { destination: duck, tempo: sound.bpm });
	pad.reverb.set(LEVELS.reverb);

	const settings = (next: Sound, time: number) => {
		lead.cutoff.set(filterHz(next.filter), time);
		pad.cutoff.set(filterHz(next.filter) * PAD_FILTER, time);
		lead.echo.set(echoLevel(next.echo), time);
		lead.tempo(next.bpm, time);
		pad.tempo(next.bpm, time);
	};
	settings(sound, 0);

	/** A gain each sound passes through, so a sound scheduled ahead can be cut by disconnecting it. */
	const gate = (destination: AudioNode) => {
		const node = gain(1);
		node.connect(destination);
		return { node, cancel: () => node.disconnect() };
	};

	const noise = (
		destination: AudioNode,
		time: number,
		filter: { type: BiquadFilterType; frequency: number; q: number },
		peak: number,
		length: number
	) => {
		const source = context.createBufferSource();
		const shape = context.createBiquadFilter();
		const envelope = context.createGain();
		source.buffer = noiseFor(context);
		source.loop = true;
		shape.type = filter.type;
		shape.frequency.value = filter.frequency;
		shape.Q.value = filter.q;
		envelope.gain.setValueAtTime(peak, time);
		envelope.gain.exponentialRampToValueAtTime(SILENT, time + length);
		source.connect(shape).connect(envelope).connect(destination);
		source.start(time);
		source.stop(time + length + 0.02);
	};

	const oscillator = (destination: AudioNode, type: OscillatorType, midi: number, time: number, end: number) => {
		const node = context.createOscillator();
		node.type = type;
		node.frequency.value = midiToFrequency(midi);
		node.connect(destination);
		node.start(time);
		node.stop(end);
		return node;
	};

	/** A gain that rises in 6 ms and dies away over the lead's decay. */
	const pluckEnvelope = (destination: AudioNode, peak: number, time: number) => {
		const envelope = gain(0);
		envelope.gain.setValueAtTime(0, time);
		envelope.gain.linearRampToValueAtTime(peak, time + 0.006);
		envelope.gain.exponentialRampToValueAtTime(SILENT, time + LEAD_DECAY);
		envelope.connect(destination);
		return envelope;
	};

	/** Three saws, one at pitch and one 12 cents either side. */
	const pluck = (destination: AudioNode, midi: number, time: number, velocity: number) => {
		const envelope = pluckEnvelope(destination, LEVELS.lead * velocity, time);
		for (const detune of [-12, 0, 12]) {
			oscillator(envelope, 'sawtooth', midi, time, time + LEAD_DECAY + 0.03).detune.value = detune;
		}
	};

	const shimmer = (destination: AudioNode, midi: number, time: number, velocity: number) => {
		const envelope = pluckEnvelope(destination, LEVELS.lead * LEVELS.shimmer * velocity, time);
		oscillator(envelope, 'triangle', midi, time, time + LEAD_DECAY + 0.03).detune.value = 5;
	};

	/** A saw through a closing filter over a sine an octave down, lasting most of the step. */
	const bass = (destination: AudioNode, midi: number, time: number, length: number) => {
		const end = time + length * 0.85;
		const filter = context.createBiquadFilter();
		const envelope = gain(0);
		filter.type = 'lowpass';
		filter.Q.value = 4;
		filter.frequency.setValueAtTime(1100, time);
		filter.frequency.exponentialRampToValueAtTime(260, end);
		envelope.gain.setValueAtTime(0, time);
		envelope.gain.linearRampToValueAtTime(LEVELS.bass, time + 0.004);
		envelope.gain.exponentialRampToValueAtTime(0.001, end);
		filter.connect(envelope).connect(destination);
		oscillator(filter, 'sawtooth', midi, time, end + 0.02);
		oscillator(envelope, 'sine', midi - 12, time, end + 0.02);
	};

	const duckUnderKick = (time: number, length: number) => {
		duck.gain.setValueAtTime(LEVELS.duck, time);
		duck.gain.linearRampToValueAtTime(1, time + length * 3.2);
	};

	const sweeps = [
		{ effects: lead, from: 380, to: 9000 },
		{ effects: pad, from: 240, to: 5400 }
	];

	return {
		play(event, step) {
			const { time, duration } = step;
			switch (event.voice) {
				case 'lead': {
					const { node, cancel } = gate(lead.input);
					pluck(node, event.midi, time, event.velocity);
					return cancel;
				}
				case 'shimmer': {
					const { node, cancel } = gate(lead.input);
					shimmer(node, event.midi, time, event.velocity);
					return cancel;
				}
				case 'bass': {
					const { node, cancel } = gate(master);
					bass(node, event.midi, time, duration);
					return cancel;
				}
				case 'pad': {
					const { node, cancel } = gate(pad.input);
					playPad(node, event.midi, { time, level: LEVELS.pad, duration: duration * event.length });
					return cancel;
				}
				case 'kick': {
					const { node, cancel } = gate(master);
					playKick(node, { time, level: LEVELS.kick * event.velocity });
					duckUnderKick(time, duration);
					return cancel;
				}
				case 'clap': {
					const { node, cancel } = gate(master);
					playClap(node, { time, level: LEVELS.clap * event.velocity });
					return cancel;
				}
				case 'hat': {
					const { node, cancel } = gate(master);
					playHat(node, { time, level: LEVELS.hat * event.velocity });
					return cancel;
				}
				case 'openHat': {
					const { node, cancel } = gate(master);
					noise(node, time, { type: 'highpass', frequency: 7500, q: 0.7 }, LEVELS.openHat * event.velocity, 0.12);
					return cancel;
				}
			}
		},
		set: settings,
		rise(time, seconds) {
			const { node, cancel } = gate(master);
			const source = context.createBufferSource();
			const filter = context.createBiquadFilter();
			const envelope = gain(0);
			source.buffer = noiseFor(context);
			source.loop = true;
			filter.type = 'bandpass';
			filter.Q.value = 2;
			filter.frequency.setValueAtTime(300, time);
			filter.frequency.exponentialRampToValueAtTime(9000, time + seconds);
			envelope.gain.setValueAtTime(SILENT, time);
			envelope.gain.exponentialRampToValueAtTime(0.3, time + seconds);
			envelope.gain.setValueAtTime(0, time + seconds + 0.001);
			source.connect(filter).connect(envelope).connect(node);
			source.start(time);
			source.stop(time + seconds + 0.05);
			for (const { effects, from, to } of sweeps) {
				effects.cutoff.set(from, time);
				effects.cutoff.rampTo(to, time + seconds - 0.02, time);
			}
			return cancel;
		},
		roll(time, progress) {
			const { node, cancel } = gate(master);
			noise(node, time, { type: 'highpass', frequency: 1200 + 2800 * progress, q: 0.8 }, 0.07 + 0.2 * progress, 0.07);
			return cancel;
		},
		drop(time, next) {
			const { node, cancel } = gate(master);
			noise(node, time, { type: 'highpass', frequency: 5200, q: 0.5 }, 0.32, 1.8);
			const sub = context.createOscillator();
			const envelope = gain(0);
			sub.frequency.setValueAtTime(90, time);
			sub.frequency.exponentialRampToValueAtTime(32, time + 0.9);
			envelope.gain.setValueAtTime(0.7, time);
			envelope.gain.exponentialRampToValueAtTime(0.001, time + 1.1);
			sub.connect(envelope).connect(node);
			sub.start(time);
			sub.stop(time + 1.15);
			lead.cutoff.set(Math.max(filterHz(next.filter), 3200), time);
			lead.cutoff.rampTo(filterHz(next.filter), time + (60 / next.bpm / 4) * BAR * 2, time + (60 / next.bpm / 4) * BAR);
			pad.cutoff.set(filterHz(next.filter) * PAD_FILTER, time);
			return cancel;
		},
		release(next) {
			const now = context.currentTime;
			duck.gain.cancelScheduledValues(now);
			duck.gain.setValueAtTime(1, now);
			settings(next, now);
		},
		disconnect() {
			lead.disconnect();
			pad.disconnect();
			for (const node of [duck, master, compressor]) node.disconnect();
		}
	};
};
