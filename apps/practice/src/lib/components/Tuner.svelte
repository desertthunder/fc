<!--
	@component
	A tuner that listens to a guitar through a microphone or a guitar-to-USB cable. It asks for the input when it is
	put on the page and lets go of it when it is taken off. The sound is only measured here: it is not kept or sent.
-->
<script lang="ts">
	import { detectPitch, frequencyToMidi, midiToFrequency } from '@fc/audio';
	import { type AudioInput, type AudioInputStatus, createAudioInput } from '@fc/input';
	import { type Tuning, TUNINGS } from '@fc/theory';
	import { Button, Notice, Segmented, Select, Toggle } from '@fc/ui';
	import { onMount } from 'svelte';
	import { tabString } from '../guitar';
	import {
		centsOff,
		createSteadyPitch,
		IN_TUNE,
		nearestString,
		notePitch,
		offText,
		pegText,
		tuneState,
		type TuneState
	} from '../tuner';

	type Props = {
		/** The tuning to start on: the drill's. */
		tuning: Tuning;
		onclose: () => void;
	};

	let { tuning: startTuning, onclose }: Props = $props();

	const CHOICES = [
		{ value: 'guitar', label: 'Standard' },
		{ value: 'dropD', label: 'Drop D' }
	] as const;
	/** Time between readings, in milliseconds. */
	const READ_EVERY = 60;
	/** Time between the readings said to a screen reader, in milliseconds. */
	const SAY_EVERY = 2500;
	/** The input picked last on this device. Kept apart from the practice data, since it means nothing on another one. */
	const INPUT_KEY = 'fc-practice-audio-input';
	/** The ends of the scale, in cents. */
	const SCALE = 50;
	const ICONS: Record<TuneState, string> = {
		'in-tune': 'i-bi-check-lg',
		flat: 'i-bi-caret-down-fill',
		sharp: 'i-bi-caret-up-fill'
	};

	// svelte-ignore state_referenced_locally
	let choice = $state<string>(startTuning === TUNINGS.dropD ? 'dropD' : 'guitar');
	const tuning = $derived(choice === 'dropD' ? TUNINGS.dropD : TUNINGS.guitar);

	let status = $state.raw<AudioInputStatus>({ state: 'idle', devices: [] });
	let input: AudioInput | undefined;
	let steady = createSteadyPitch();

	/** Whether the string is worked out from the pitch, rather than picked from the list. */
	let finding = $state(true);
	/** The string being tuned, as an index into the tuning. */
	let string = $state(0);
	/** The last pitch heard on each string, as a MIDI note with a fraction. */
	let heard = $state<(number | undefined)[]>([]);
	/** A string is sounding now. */
	let sounding = $state(false);
	let said = $state('');

	const target = $derived(notePitch(tuning.strings[string]));
	const pitch = $derived(heard[string]);
	const cents = $derived(pitch === undefined ? undefined : centsOff(pitch, tuning.strings[string]));
	const tune = $derived(cents === undefined ? undefined : tuneState(cents));
	/** Where the marker sits on the scale, in percent. */
	const marker = $derived(50 + (Math.max(-SCALE, Math.min(SCALE, cents ?? 0)) / SCALE) * 50);

	const forget = () => {
		heard = [];
		sounding = false;
		steady = createSteadyPitch();
	};

	const PROBLEMS: Partial<Record<AudioInputStatus['state'], { title: string; text: string }>> = {
		blocked: {
			title: 'The microphone is blocked',
			text: 'The tuner cannot hear the guitar until this site may use the microphone. Allow it in the site settings of the browser, then try again. A guitar-to-USB cable counts as a microphone.'
		},
		none: {
			title: 'No microphone or cable found',
			text: 'Plug in a guitar-to-USB cable or a microphone, then try again.'
		},
		failed: { title: 'The input did not open', text: 'Another app may be using it. Close that app, then try again.' },
		lost: { title: 'The input was disconnected', text: 'Plug it back in, then try again.' },
		unsupported: {
			title: 'This browser has no audio input',
			text: 'The tuner needs one to hear the guitar. Try another browser.'
		}
	};
	const problem = $derived(PROBLEMS[status.state]);

	const savedInput = () => {
		try {
			return localStorage.getItem(INPUT_KEY) ?? undefined;
		} catch {
			return undefined;
		}
	};

	const pickInput = (device: string) => {
		if (!device || device === status.device) return;
		try {
			localStorage.setItem(INPUT_KEY, device);
		} catch {
			// With storage blocked, the input is picked again next time.
		}
		forget();
		void input?.open(device);
	};

	const read = () => {
		const frame = input?.read();
		if (!frame) {
			sounding = false;
			return;
		}
		const found = detectPitch(frame.samples, frame.sampleRate);
		const midi = steady(found && frequencyToMidi(found.frequency));
		sounding = midi !== null;
		if (midi === null) return;
		if (finding) string = nearestString(tuning, midi);
		heard[string] = midi;
	};

	const say = () => {
		if (sounding && cents !== undefined)
			said = `String ${tabString(tuning, string)}, ${target.name}. ${offText(cents)}.`;
	};

	/** The heading takes the focus, since the button that opened the tuner is hidden under it. */
	const focus = (node: HTMLElement) => node.focus();

	onMount(() => {
		input = createAudioInput({ onStatus: (next) => (status = next) });
		void input.open(savedInput());
		const reading = setInterval(read, READ_EVERY);
		const saying = setInterval(say, SAY_EVERY);
		return () => {
			clearInterval(reading);
			clearInterval(saying);
			input?.close();
		};
	});
</script>

<main>
	<div class="top">
		<div class="intro">
			<div><Button icon="i-bi-arrow-left" onclick={onclose}>Back to the drill</Button></div>
			<h1 tabindex="-1" {@attach focus}>Tune up</h1>
		</div>
		<Segmented label="Tuning" items={CHOICES} bind:value={choice} onpick={forget} />
	</div>

	{#if problem}
		<Notice tone="error" title={problem.title}>
			{problem.text}
			{#snippet actions()}
				{#if status.state !== 'unsupported'}
					<Button onclick={() => input?.open(savedInput())}>Try again</Button>
				{/if}
			{/snippet}
		</Notice>
	{/if}

	<div class="tuner">
		<div class="strings">
			<ol aria-label="Strings, lowest first">
				{#each tuning.strings as note, index (index)}
					{@const { name, octave } = notePitch(note)}
					{@const last = heard[index]}
					{@const off = last === undefined ? undefined : centsOff(last, note)}
					<li>
						<button
							type="button"
							aria-pressed={index === string}
							onclick={() => {
								finding = false;
								string = index;
							}}>
							<span class="number"><span class="hidden">String </span>{tabString(tuning, index)}</span>
							<span class="name">{name}<span class="octave">{octave}</span></span>
							<span class="hertz">{midiToFrequency(note).toFixed(1)} Hz</span>
							<span class="off {off === undefined ? '' : tuneState(off)}">
								{#if off !== undefined}
									<span class={ICONS[tuneState(off)]} aria-hidden="true"></span>
									<span class="words">{offText(off)}</span>
								{/if}
							</span>
						</button>
					</li>
				{/each}
			</ol>
			<Toggle bind:checked={finding}>Find the string for me</Toggle>
		</div>

		<section aria-label="String {tabString(tuning, string)}">
			<div class="notes">
				<div class="target">{target.name}<span class="octave">{target.octave}</span></div>
				<dl>
					<div>
						<dt>Tune string {tabString(tuning, string)} to</dt>
						<dd>{target.name}{target.octave}, {midiToFrequency(tuning.strings[string]).toFixed(1)} Hz</dd>
					</div>
					<div>
						<dt>{sounding || pitch === undefined ? 'Heard' : 'Last heard'}</dt>
						<dd>
							{#if pitch === undefined}
								Nothing yet
							{:else}
								{notePitch(pitch).name}{notePitch(pitch).octave}, {midiToFrequency(pitch).toFixed(1)} Hz
							{/if}
						</dd>
					</div>
				</dl>
			</div>

			<div class="scale" class:quiet={!sounding} aria-hidden="true">
				<div class="track">
					<span class="zone" style:width="{(IN_TUNE / SCALE) * 100}%"></span>
					{#each { length: 11 }, tick (tick)}
						<span class="tick" class:middle={tick === 5} style:left="{tick * 10}%"></span>
					{/each}
					{#if tune}
						<span class="marker {tune}" style:left="{marker}%">
							{#if tune === 'in-tune'}<span class="i-bi-check-lg"></span>{/if}
						</span>
					{/if}
				</div>
				<div class="ends"><span>Flat</span><span>In tune</span><span>Sharp</span></div>
			</div>

			<div class="result">
				{#if pitch !== undefined && cents !== undefined && tune}
					<p class="verdict {tune}"><span class={ICONS[tune]} aria-hidden="true"></span>{offText(cents)}</p>
					<p>{pegText(tuning, string, pitch)}</p>
				{:else if status.state === 'listening'}
					<p class="verdict">Listening</p>
					<p>Play one open string and let it ring.</p>
				{:else if status.state === 'asking'}
					<p class="verdict">Waiting for the microphone</p>
					<p>Allow it when the browser asks.</p>
				{:else}
					<p class="verdict">Not listening</p>
				{/if}
			</div>
			<p class="hidden" aria-live="polite">{said}</p>

			{#if status.devices.length > 1}
				<div class="input">
					<Select
						label="Input"
						items={status.devices.map(({ id, name }) => ({ value: id, label: name }))}
						bind:value={() => status.device ?? '', pickInput} />
				</div>
			{/if}
			<p class="note">The sound is not recorded or sent anywhere.</p>
		</section>
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-6);
		width: 100%;
		max-width: 67.5rem;
		margin: 0 auto;
		padding: var(--fc-space-6) var(--fc-space-8) var(--fc-space-12);
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--fc-space-3) var(--fc-space-8);
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	h1 {
		margin: 0;
		font: 500 2.125rem / 1.1 var(--fc-font-title);
		outline: 0;
	}

	p,
	dl,
	dd,
	ol {
		margin: 0;
		padding: 0;
	}

	.tuner {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-6) var(--fc-space-8);
	}

	.strings {
		display: flex;
		flex: 1 1 18rem;
		flex-direction: column;
		gap: var(--fc-space-3);
		min-width: 0;
	}

	ol {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
		list-style: none;
	}

	li button {
		display: flex;
		align-items: center;
		gap: var(--fc-space-3);
		width: 100%;
		min-height: 2.75rem;
		padding: 0 var(--fc-space-3);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		font-variant-numeric: tabular-nums;
		text-align: left;
		cursor: pointer;
		transition: background-color var(--fc-fast) var(--fc-ease);
	}

	li button:hover {
		background: var(--fc-raised);
	}

	li button[aria-pressed='true'] {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
		box-shadow: inset 0 -2px 0 var(--fc-accent);
	}

	li button:focus-visible {
		outline: 2px solid var(--fc-fg);
		outline-offset: 1px;
	}

	.number,
	.hertz,
	.octave,
	dt,
	.ends,
	.note {
		color: var(--fc-muted);
	}

	.number,
	.hertz,
	.off,
	.note {
		font-size: var(--fc-text-sm);
	}

	.name {
		min-width: 2.25rem;
		font-size: var(--fc-text-lg);
		font-weight: 500;
	}

	.name .octave {
		font-size: var(--fc-text-xs);
	}

	.hertz {
		flex: 1 1 0;
	}

	.off {
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-1);
	}

	.in-tune {
		color: var(--fc-green);
	}

	.flat,
	.sharp {
		color: var(--fc-yellow);
	}

	section {
		display: flex;
		flex: 2 1 26rem;
		flex-direction: column;
		gap: var(--fc-space-6);
		min-width: 0;
		padding: var(--fc-space-6);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.notes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-4) var(--fc-space-8);
	}

	.target {
		min-width: 8rem;
		font: 500 6rem / 0.9 var(--fc-font-title);
	}

	.target .octave {
		font-size: 2.25rem;
	}

	dl {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		font-variant-numeric: tabular-nums;
	}

	dt {
		font-size: var(--fc-text-sm);
	}

	.scale {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		transition: opacity var(--fc-base) var(--fc-ease);
	}

	.scale.quiet {
		opacity: 0.6;
	}

	.track {
		position: relative;
		height: 3rem;
		margin: 0 0.75rem;
	}

	.zone,
	.tick,
	.marker {
		position: absolute;
		translate: -50% 0;
	}

	.zone {
		top: 0;
		left: 50%;
		height: 1.5rem;
		border: 1px solid var(--fc-green);
		background: var(--fc-raised);
		/* Its width covers both sides of the note. */
		box-sizing: border-box;
	}

	.tick {
		top: 0.5rem;
		width: 1px;
		height: 1rem;
		background: var(--fc-edge);
	}

	.tick.middle {
		top: 0;
		width: 2px;
		height: 1.5rem;
		background: var(--fc-fg);
	}

	.marker {
		top: 1.625rem;
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		background: currentColor;
		clip-path: polygon(50% 0, 100% 100%, 0 100%);
		transition: left var(--fc-fast) linear;
	}

	.marker.in-tune {
		border-radius: 50%;
		clip-path: none;
	}

	.marker.in-tune > span {
		color: var(--fc-bg);
		font-size: var(--fc-text-sm);
	}

	/* Equal thirds, so the middle word sits under the middle of the scale. */
	.ends {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		font-size: var(--fc-text-xs);
	}

	.ends span:nth-child(2) {
		text-align: center;
	}

	.ends span:last-child {
		text-align: right;
	}

	/* Holds two lines, so the page keeps still when a string starts to sound. */
	.result {
		min-height: 3.75rem;
	}

	.verdict {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		font-size: var(--fc-text-xl);
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}

	.input {
		max-width: 22rem;
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* The strings sit in one row above the reading, so both fit on a phone at once. */
	@media (max-width: 40rem) {
		main {
			gap: var(--fc-space-4);
			padding: var(--fc-space-4) var(--fc-space-4) var(--fc-space-8);
		}

		ol {
			flex-direction: row;
		}

		li {
			flex: 1 1 0;
			min-width: 0;
		}

		li button {
			flex-direction: column;
			justify-content: center;
			gap: 0;
			min-height: 4.25rem;
			padding: var(--fc-space-1) 0;
		}

		.name {
			min-width: 0;
		}

		li .hertz {
			display: none;
		}

		/* Only the arrow or the check fits. The words stay for screen readers. */
		li .words {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}

		.off {
			min-height: 1rem;
		}

		section {
			gap: var(--fc-space-4);
			padding: var(--fc-space-4);
		}

		.target {
			min-width: 6rem;
			font-size: 4.5rem;
		}

		.top :global(.btn) {
			height: var(--fc-control-touch);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		li button,
		.scale,
		.marker {
			transition: none;
		}
	}
</style>
