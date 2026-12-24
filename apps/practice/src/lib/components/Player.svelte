<script lang="ts">
	import { clampTempo, TEMPO_MAX, TEMPO_MIN } from '@fc/audio';
	import {
		buildDrill,
		drillHands,
		drillTuning,
		gradeTake,
		type DrillEvent,
		type Hand,
		isChordDrill,
		type PlayedNote,
		type TakeResult
	} from '@fc/drills';
	import { createNoteInput, type MidiStatus, type NoteEvent, type NoteInput } from '@fc/input';
	import { BeatGrid, Button, DrumPads, PianoKeys, Segmented, Staff, Toggle } from '@fc/ui';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { engine, loadPads, loadPiano, playPad, within } from '#lib/audio.js';
	import FindView from '#lib/components/FindView.svelte';
	import GuitarSettings from '#lib/components/GuitarSettings.svelte';
	import GuitarView from '#lib/components/GuitarView.svelte';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import SaveButton from '#lib/components/SaveButton.svelte';
	import Tuner from '#lib/components/Tuner.svelte';
	import { formatScore } from '#lib/describe.js';
	import { clefFor, staffBars } from '#lib/keys-staff.js';
	import { guitarPart, retuneText } from '#lib/guitar.js';
	import type { Concept } from '#lib/concepts/types.js';
	import type { LessonDrill } from '#lib/concepts/content.js';
	import { type Playback, startPlayback } from '#lib/playback.js';
	import { practice } from '#lib/practice.svelte.js';
	import { bestScore, lastTake, recordTake } from '#lib/progress.js';
	import {
		barsOf,
		biasLabel,
		eventAtBeat,
		footSteps,
		gridBars,
		type GridRow,
		handEventsAtBeat,
		handScores,
		staffChords,
		stepAtBeat,
		takeAdvice,
		timingLabel
	} from '#lib/take.js';

	type Props = { drill: LessonDrill; concept: Concept };
	// Written out here because the linter cannot follow types exported from a `.svelte` file.
	type Pad = 'L' | 'R' | 'F';
	type KeyMark = 'next' | 'chord' | 'leftHand' | 'rightHand';

	let { drill, concept }: Props = $props();

	/** How far one press of the tempo buttons moves, in beats per minute. */
	const TEMPO_STEP = 4;
	/** Beats to keep listening after the last bar, so a late last note still counts. */
	const TAIL = 1;
	/** How long a pad stays lit after a hit from a keyboard, in milliseconds. */
	const FLASH = 120;
	/** Semitones above the lowest key for the F and J keys, which play the left and right pads. */
	const LEFT_KEY = 5;
	const RIGHT_KEY = 11;

	// The page remounts this component for each drill, so the drill's kind is fixed for its whole life.
	// svelte-ignore state_referenced_locally
	const settings = drill.settings;
	/** A find the note drill is built again when its sharps and flats switch changes, so it waits for the take. */
	const built = $derived(
		buildDrill(
			settings.type === 'find'
				? { ...settings, accidentals: settings.accidentals || practice.data.settings.guitar.accidentals }
				: settings
		)
	);
	const HAND_NAMES = { L: 'left hand', R: 'right hand' } as const;
	const isRhythm = settings.type === 'rhythm';
	const isChords = isChordDrill(settings);
	const isFind = settings.type === 'find';
	const bars = $derived(barsOf(built));
	const grid = $derived(isRhythm ? gridBars(built) : []);
	const foot = $derived(footSteps(built));
	/** A guitar drill is drawn on the guitar view and played along with. Only the tuner listens to a guitar, so nothing is graded. */
	// svelte-ignore state_referenced_locally
	const guitar = drill.instrument === 'guitar' && !isRhythm;
	const tuning = drillTuning(settings);
	const part = $derived(guitar ? guitarPart(built, tuning) : undefined);
	/** What to retune before a drill in another tuning. Empty in standard tuning. */
	const retune = $derived(guitar ? retuneText(tuning, built.names) : '');
	const tabbed = settings.type === 'tab' || settings.type === 'scale';
	/** A keys drill can be read from a staff over each bar. Only a drill written to be read opens with it on. */
	const staffable = !isRhythm && !guitar && !isFind;
	// svelte-ignore state_referenced_locally
	let showStaff = $state(staffable && drill.staff !== undefined);
	const clef = $derived(drill.staff ?? clefFor(built));
	const staves = $derived(showStaff ? staffBars(built, bars) : []);

	/** A keys drill with a part for each hand. Its notes are marked L and R, and either hand can be practiced alone. */
	const twoHands = $derived(!isRhythm && !guitar && !isFind && drillHands(built).length > 1);
	/**
	 * The keys shown: from the C at or below the lowest note, and at least as far as the computer keyboard reaches.
	 * Two hands get four octaves, which scroll sideways on a narrow screen.
	 */
	const pitches = $derived(built.events.flatMap((event) => event.midi));
	const from = $derived(pitches.length ? Math.floor(Math.min(...pitches) / 12) * 12 : 48);
	const to = $derived(twoHands ? Math.max(...pitches, from + 48) : Math.max(...pitches, from + 16) + 1);

	type Practiced = 'both' | Hand;
	const HAND_ITEMS = [
		{ value: 'both', label: 'Both' },
		{ value: 'R', label: 'Right' },
		{ value: 'L', label: 'Left' }
	] as const;
	/** The hand played in a two-hand drill, or both. Starts on both each time the drill opens. */
	let practiced = $state<Practiced>('both');
	/** The hand graded in the take under way or just finished, when only one was. */
	let takeHand = $state<Hand>();

	let chosenBpm = $state<number>();
	/** Carry on at the tempo of the last take, since tempo is the thing being worked on. */
	const bpm = $derived(chosenBpm ?? lastTake(practice.data, drill.id)?.bpm ?? drill.bpm);
	let metronome = $state(true);
	let countIn = $state(true);
	// A pad or guitar drill is played along with on a real instrument, which a take does not listen to: it plays the
	// drill and saves the take without a grade. Keys are graded, since a MIDI or computer keyboard can be heard.
	let guide = $state(isRhythm || guitar);
	let grade = $state(!isRhythm && !guitar);

	let playing = $state(false);
	/** Where the take has got to, in beats. Negative during the count-in, `null` when stopped. */
	let beat = $state<number | null>(null);
	let countText = $state('');
	/** The grade so far while playing, then the finished grade. */
	let result = $state<TakeResult | null>(null);
	let outcome = $state<'graded' | 'ungraded' | 'silent' | null>(null);
	let noAudio = $state(false);

	let held = $state<number[]>([]);
	let flashing = $state<Pad[]>([]);
	let midi = $state<MidiStatus>({ state: 'idle', devices: [] });
	let source = $state<NoteEvent['source']>();

	let playback: Playback | null = null;
	/** The tempo the take was started at, which is the one it is graded and saved at. */
	let takeBpm = $state(0);
	let notes: PlayedNote[] = [];
	let frame = 0;
	let input: NoteInput | undefined;

	const offset = () => practice.data.settings.timingOffset;

	const tick = () => {
		if (!playback) return;
		const now = playback.beat();
		if (now >= built.totalBeats + TAIL) return finish();
		beat = now;
		const position = playback.position();
		countText =
			position.phase === 'count-in'
				? `Count in ${position.count}`
				: position.phase === 'playing'
					? `Bar ${position.bar + 1}, beat ${Math.floor(now % built.beatsPerBar) + 1}`
					: 'Last notes';
		frame = requestAnimationFrame(tick);
	};

	/** How long Start waits for the recordings before going ahead with the synth, in milliseconds. */
	const SAMPLE_WAIT = 1500;
	let starting = false;
	let recordings: Promise<void> = Promise.resolve();

	const start = async () => {
		if (starting || playing) return;
		// Unlock first, while this is still the click: the recordings can only be decoded after it.
		if (!engine.unlock()) {
			noAudio = true;
			return;
		}
		starting = true;
		await within(SAMPLE_WAIT, recordings);
		starting = false;
		takeBpm = bpm;
		takeHand = twoHands && practiced !== 'both' ? practiced : undefined;
		playback = startPlayback(engine, built, {
			bpm,
			metronome,
			// With one hand practiced, the app plays the other.
			guide: guide || takeHand !== undefined,
			...(takeHand && !guide ? { guideHands: [takeHand === 'L' ? 'R' : 'L'] as const } : {}),
			countIn: countIn ? built.beatsPerBar : 0,
			...(part ? { strings: part.midi, strums: part.strokes } : {})
		});
		if (!playback) {
			noAudio = true;
			return;
		}
		notes = [];
		result = null;
		outcome = null;
		playing = true;
		tick();
	};

	const halt = () => {
		cancelAnimationFrame(frame);
		playback?.stop();
		playback = null;
		playing = false;
		beat = null;
	};

	/** Stop part way: the take is thrown away. */
	const stop = () => {
		halt();
		result = null;
	};

	/** The button that opened the tuner, which takes the focus back when it closes. */
	let tuneButton: Element | null = null;
	const tunerOpen = $derived(guitar && page.state.tuner === true);

	/** Open the tuner in place of the drill, as a step in the history, so the browser's Back closes it too. */
	const openTuner = () => {
		if (playing) stop();
		tuneButton = document.activeElement;
		void goto(resolve(`/(app)/play?drill=${drill.id}`), { state: { tuner: true }, shallow: true });
	};

	$effect(() => {
		if (tunerOpen) return;
		if (tuneButton instanceof HTMLElement) tuneButton.focus();
		tuneButton = null;
	});

	const finish = () => {
		halt();
		// A graded take needs notes. A play-along take is saved either way, since it may be on a real instrument.
		if (grade && !notes.length) {
			result = null;
			outcome = 'silent';
			return;
		}
		const graded = gradeTake(built, notes, { bpm: takeBpm, offset: offset(), hand: takeHand });
		result = grade ? graded : null;
		outcome = grade ? 'graded' : 'ungraded';
		practice.update((data) =>
			recordTake(data, {
				drillId: drill.id,
				instrument: drill.instrument,
				bpm: takeBpm,
				time: Date.now(),
				score: grade ? graded.score : null,
				...(takeHand ? { hands: takeHand === 'L' ? ('left' as const) : ('right' as const) } : {})
			})
		);
	};

	const flash = (pad: Pad) => {
		flashing = [...flashing, pad];
		setTimeout(() => {
			const first = flashing.indexOf(pad);
			flashing = flashing.filter((_, i) => i !== first);
		}, FLASH);
	};

	const onNote = (note: NoteEvent) => {
		source = note.source;
		if (note.type === 'off') {
			held = held.filter((midi) => midi !== note.midi);
			return;
		}
		// Sound can only start from a click, tap or key press. A MIDI note is not one, so it waits for Start.
		if (note.source !== 'midi') engine.unlock();
		if (isRhythm) {
			const pad: Pad = note.midi - from <= (LEFT_KEY + RIGHT_KEY) / 2 ? 'L' : 'R';
			playPad(pad === 'L' ? 'hit-left' : 'hit-right');
			// The pads light themselves when tapped. Keys and MIDI pads light the nearer one.
			if (note.source !== 'pointer') flash(pad);
		} else {
			engine.tone(note.midi, { duration: 0.7 });
			if (!held.includes(note.midi)) held = [...held, note.midi];
		}
		if (!playback) return;
		const time = playback.toDrillTime(note.time);
		// Anything from early in the count-in is warming up, not part of the take.
		if (time < -30_000 / takeBpm) return;
		notes.push({ midi: note.midi, time });
		if (grade) result = gradeTake(built, notes, { bpm: takeBpm, offset: offset(), hand: takeHand });
	};

	const hitPad = (pad: Pad) => {
		if (pad === 'F') {
			// The foot keeps time for you and is not graded.
			engine.unlock();
			playPad('foot');
			return;
		}
		input?.press(from + (pad === 'L' ? LEFT_KEY : RIGHT_KEY));
	};

	onMount(() => {
		// The guitar voice is made as it plays, and nothing listens to a guitar, so there is nothing to load or connect.
		if (guitar) return halt;
		input = createNoteInput({ onNote, onStatus: (status) => (midi = status), base: from, tap: false });
		recordings = isRhythm ? loadPads(resolve('/')) : loadPiano(from, to, resolve('/'));
		// Ask for MIDI straight away only when the browser will not show a prompt for it.
		navigator.permissions
			?.query({ name: 'midi' })
			.then((permission) => {
				if (permission.state === 'granted') void input?.connectMidi();
			})
			.catch(() => undefined);
		return () => {
			halt();
			input?.dispose();
		};
	});

	/** The event being played, or the first one while waiting to start. */
	const current = $derived(beat === null ? 0 : (eventAtBeat(built, beat) ?? 0));
	const cursor = $derived(beat === null ? null : stepAtBeat(built, beat));
	/**
	 * A rhythm drill shows one bar at a time while it is played, so the pads stay on screen under it. Every bar is
	 * laid out once a graded take is in, to read the timing back.
	 */
	const allBars = $derived(!playing && outcome === 'graded');
	const barShown = $derived(cursor?.bar ?? (beat !== null && beat >= built.totalBeats ? grid.length - 1 : 0));
	/** An event's grade is shown once it has been played, or once its beat has gone by without it. */
	const shown = (index: number) => {
		const graded = result?.events[index];
		if (!graded || graded.status === 'skipped') return undefined;
		if (!playing || graded.status !== 'missed') return graded;
		return beat !== null && built.events[index].beat < beat - built.minGap / 2 ? graded : undefined;
	};

	/** Each hand's first event, shown before a take starts and during the count-in. */
	const firstByHand = $derived(
		Object.fromEntries(
			drillHands(built).map((hand) => [hand, built.events.findIndex((event) => (event.hand ?? 'R') === hand)])
		) as Partial<Record<Hand, number>>
	);
	/** The event each hand is on, in a two-hand drill. */
	const byHand = $derived<Partial<Record<Hand, number>>>(
		twoHands ? { ...firstByHand, ...(beat === null ? {} : handEventsAtBeat(built, beat)) } : {}
	);
	const nowIndexes = $derived(twoHands ? Object.values(byHand) : [current]);

	const marks = $derived.by(() => {
		const out: Record<number, KeyMark> = {};
		if (twoHands) {
			for (const [hand, index] of Object.entries(byHand))
				for (const note of built.events[index].midi) out[note] = hand === 'L' ? 'leftHand' : 'rightHand';
			return out;
		}
		for (const note of built.events[current]?.midi ?? []) out[note] = isChords ? 'chord' : 'next';
		return out;
	});
	const labels = $derived.by((): Record<number, string> => {
		if (twoHands) {
			const out: Record<number, string> = {};
			for (const [hand, index] of Object.entries(byHand)) for (const note of built.events[index].midi) out[note] = hand;
			return out;
		}
		return isChords || !built.events[current] ? {} : { [built.events[current].midi[0]]: built.events[current].label };
	});
	/** The notes the keys keep in view when they scroll. */
	const follow = $derived(twoHands ? nowIndexes.flatMap((index) => built.events[index].midi) : []);
	/** The events of a bar played by one hand. */
	const ofHand = (bar: { index: number; event: DrillEvent }[], hand: Hand) =>
		bar.filter(({ event }) => (event.hand ?? 'R') === hand);
	/** How many events the last take graded: all of them, or one hand's. */
	const counted = $derived(result ? result.events.filter((event) => event.status !== 'skipped').length : 0);
	const gridNotes = (row: GridRow) => {
		const out: Record<number, string> = {};
		for (const [step, index] of Object.entries(row.eventAt)) {
			const graded = shown(index);
			if (graded) out[Number(step)] = timingLabel(graded);
		}
		return out;
	};

	/** The drills of the concept's part on this drill's instrument. */
	const drills = $derived(concept.parts[drill.instrument as keyof Concept['parts']]?.drills ?? [drill]);
	const place = $derived(drills.indexOf(drill));
	const best = $derived(bestScore(practice.data, drill.id));
	/** The next drill of the same part, if there is one. */
	const next = $derived(drills[place + 1]);

	const midiText = $derived(
		{
			idle: 'Not connected',
			looking: 'Looking for a keyboard',
			connected: midi.devices.join(', ') || 'Connected',
			empty: 'Nothing plugged in. It will show up here when you connect one.',
			blocked: 'The browser blocked MIDI. Allow it in the site settings, then look again.',
			unsupported: 'This browser has no MIDI. The other two still work.'
		}[midi.state]
	);
</script>

{#snippet noteBox(index: number, event: DrillEvent)}
	{@const graded = shown(index)}
	<li
		class:now={beat !== null && nowIndexes.includes(index) && beat < built.totalBeats}
		class:left={twoHands && event.hand === 'L'}
		class:right={graded?.status === 'right'}
		class:off={graded && graded.status !== 'right'}>
		<span class="name">{event.label}</span>
		{#if event.detail}<span class="detail">{event.detail}</span>{/if}
		<span class="timing">{graded ? timingLabel(graded) : '·'}</span>
	</li>
{/snippet}

{#snippet transport()}
	<div class="transport">
		{#if playing}
			<Button variant="primary" icon="i-bi-stop-fill" onclick={stop}>Stop</Button>
		{:else}
			<Button variant="primary" icon="i-bi-play-fill" onclick={start}>Start</Button>
		{/if}
		<span class="position">
			{#key playing ? countText : 'Ready'}<span class="tick">{playing ? countText : 'Ready'}</span>{/key}
		</span>
		<div class="tempo" role="group" aria-label="Tempo">
			<button
				type="button"
				aria-label="Slower"
				disabled={playing || bpm <= TEMPO_MIN}
				onclick={() => (chosenBpm = clampTempo(bpm - TEMPO_STEP))}>
				<span class="i-bi-dash" aria-hidden="true"></span>
			</button>
			<span class="bpm">{bpm} bpm</span>
			<button
				type="button"
				aria-label="Faster"
				disabled={playing || bpm >= TEMPO_MAX}
				onclick={() => (chosenBpm = clampTempo(bpm + TEMPO_STEP))}>
				<span class="i-bi-plus" aria-hidden="true"></span>
			</button>
			{#if bpm !== drill.bpm}
				<button type="button" class="reset" disabled={playing} onclick={() => (chosenBpm = drill.bpm)}>
					Back to {drill.bpm}
				</button>
			{/if}
		</div>
		<div class="switches">
			<Toggle bind:checked={metronome} disabled={playing}>Metronome</Toggle>
			<Toggle bind:checked={countIn} disabled={playing}>Count-in</Toggle>
			<Toggle bind:checked={guide} disabled={playing}>Play it for me</Toggle>
			{#if !part}<Toggle bind:checked={grade} disabled={playing}>Grade</Toggle>{/if}
			{#if staffable}<Toggle bind:checked={showStaff}>Staff</Toggle>{/if}
		</div>
		{#if twoHands}
			<Segmented
				label="Hands"
				items={HAND_ITEMS}
				value={practiced}
				onpick={(value) => {
					if (!playing) practiced = value as Practiced;
				}} />
		{/if}
	</div>
	{#if noAudio}
		<p class="warning" role="alert">This browser cannot play sound, so the drill has no click to play against.</p>
	{/if}
{/snippet}

{#if tunerOpen}
	<Tuner {tuning} onclose={() => history.back()} />
{/if}

<!-- Kept on the page under the tuner, so the tempo, the switches and the last take are still there after it. -->
<main hidden={tunerOpen}>
	<div class="stage">
		<div class="intro">
			<nav aria-label="Breadcrumb">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved; only the search is added -->
				<a href={`${resolve('/(app)/concepts/[id]', { id: concept.id })}?on=${drill.instrument}`}>{concept.title}</a>
				/ drill {place + 1} of {drills.length}
			</nav>
			<h1>{drill.title}</h1>
			<p class="note">{drill.note}</p>
		</div>

		{#if isFind}
			<FindView drill={built} {beat} title={drill.title}>{@render transport()}</FindView>
		{:else if part}
			<GuitarView drill={built} {part} {tuning} {current} {beat} title={drill.title} ontune={openTuner}>
				{@render transport()}
			</GuitarView>
		{:else if isRhythm}
			<div class="grids">
				{#each grid as bar, b (b)}
					<div class="grid-bar" hidden={!allBars && b !== barShown}>
						<span class="bar-name">Bar {b + 1} of {grid.length}</span>
						{#each bar.rows as row (row.hand)}
							<div class="grid-row">
								{#if row.hand}<span class="hand {row.hand === 'L' ? 'left' : 'right'}">{row.hand}</span>{/if}
								<BeatGrid
									label={row.hand ? `Bar ${b + 1}, ${HAND_NAMES[row.hand]}` : `Bar ${b + 1}`}
									steps={row.steps}
									beats={built.beatsPerBar}
									groups={built.groups}
									current={cursor?.bar === b ? cursor.step : null}
									{foot}
									notes={gridNotes(row)} />
							</div>
						{/each}
					</div>
				{/each}
			</div>
		{:else if twoHands}
			<div class="strip two">
				{#each bars as bar, b (b)}
					<div class="bar">
						<span class="bar-name">Bar {b + 1}</span>
						{#if showStaff}<Staff label="Bar {b + 1}, both hands" clef="grand" chords={staffChords(built, b)} />{/if}
						{#each ['R', 'L'] as const as hand (hand)}
							<div class="hand-row">
								<span class="hand {hand === 'L' ? 'left' : 'right'}" aria-hidden="true">{hand}</span>
								<ol aria-label="Bar {b + 1}, {HAND_NAMES[hand]}">
									{#each ofHand(bar, hand) as { index, event } (index)}
										{@render noteBox(index, event)}
									{/each}
								</ol>
							</div>
						{/each}
					</div>
				{/each}
			</div>
		{:else}
			<div class="strip">
				{#each bars as bar, b (b)}
					<div class="bar">
						<span class="bar-name">Bar {b + 1}</span>
						{#if showStaff}<Staff label={`Bar ${b + 1}`} {clef} chords={staves[b]} />{/if}
						<ol>
							{#each bar as { index, event } (index)}
								{@render noteBox(index, event)}
							{/each}
						</ol>
					</div>
				{/each}
			</div>
		{/if}

		{#if !part}{@render transport()}{/if}

		{#if !part}
			<div class="instrument">
				{#if isRhythm}
					<DrumPads
						label="Practice pads"
						active={flashing}
						foot={foot.length > 0}
						hints={{ L: 'F', R: 'J' }}
						onhit={hitPad} />
					<p>
						{#if grade}
							Tap the pads, use F and J on a computer keyboard, or hit any MIDI pad. Either hand counts: the letters are
							for you, and only the timing is graded.
						{:else}
							Play along on a real pad: the grid shows the sticking and the take is saved when it ends. To be graded on
							timing, turn Grade on and tap the pads here.
						{/if}
					</p>
					<p class="credit">
						Snare, tom and kick from the Web Audio Samples drum kits, by way of the Tone.js audio files.
						<a href={resolve('/(app)/credits')}>Credits</a>
					</p>
				{:else}
					<PianoKeys
						label={drill.title}
						{from}
						{to}
						{marks}
						{labels}
						{follow}
						pressed={held}
						onpress={(note: number) => input?.press(note)}
						onrelease={(note: number) => input?.release(note)} />
					<p>
						{twoHands
							? `L marks the left hand's next ${isChords ? 'chord' : 'note'}, on purple keys, and R the right hand's, on blue.${practiced === 'both' ? '' : ` The app plays the ${practiced === 'L' ? 'right' : 'left'} hand.`}`
							: isChords
								? 'The marked keys are the chord for this bar.'
								: 'The blue key is next.'}
						Play it on a MIDI keyboard, click or tap it here, or use the home row of a computer keyboard, where A is the lowest
						C. Any octave counts.
					</p>
					<p class="credit">
						Piano: Salamander Grand Piano by Alexander Holm, from the Tone.js audio files.
						<a href={resolve('/(app)/credits')}>Credits</a>
					</p>
				{/if}
			</div>
		{/if}
	</div>

	<aside>
		<section aria-labelledby="take">
			<h2 id="take">Last take</h2>
			<div role="status">
				{#if playing}
					<p class="quiet">{grade ? 'Grading as you play.' : 'Playing along. Finish the take to save it.'}</p>
				{:else if outcome === 'graded' && result}
					<div class="stats">
						<div>
							<span class="value">{formatScore(result.score)}</span>
							<span class="label">score at {takeBpm} bpm</span>
						</div>
						<div>
							<span class="value">{result.right} / {counted}</span>
							<span class="label">{isChords ? 'chords' : isRhythm ? 'hits' : 'notes'} right</span>
						</div>
						<div>
							<span class="value">{biasLabel(result.bias)}</span>
							<span class="label">average timing</span>
						</div>
					</div>
					{#if handScores(built, result)}<p class="hands">{handScores(built, result)}</p>{/if}
					{#if takeHand}<p class="quiet">
							Played with the {HAND_NAMES[takeHand]} only, so it does not count toward your best.
						</p>{/if}
					<SaveButton drillId={drill.id} size="sm" />
					<p>{takeAdvice(built, result)}</p>
					{#if result.extra}<p class="quiet">{result.extra} extra {result.extra === 1 ? 'note' : 'notes'}.</p>{/if}
				{:else if outcome === 'ungraded'}
					<p>Played along and saved, without a grade.</p>
					<SaveButton drillId={drill.id} size="sm" />
				{:else if outcome === 'silent'}
					<p>Nothing was played, so nothing was saved. Check the list below shows how you are playing.</p>
				{:else}
					<p class="quiet">
						{#if practice.ready && best !== null}
							Your best here is {formatScore(best)}. Press Start, wait for the count-in, then play.
						{:else}
							{isRhythm
								? 'Press Start, wait for the count-in, then play along on your pad.'
								: part
									? `${retune ? `${tuning.name} tuning. ${retune}, then press` : 'Press'} Start, wait for the count-in, then play along on your guitar.`
									: 'Press Start, wait for the count-in, then play along with the click.'}
						{/if}
					</p>
				{/if}
			</div>
		</section>

		{#if part}
			<GuitarSettings
				tab={tabbed}
				strokes={part.places.flat().some((place) => place.stroke)}
				names={built.names}
				{tuning}
				find={isFind}
				{playing}
				ontune={openTuner} />
			<section aria-labelledby="along">
				<h2 id="along">Play-along</h2>
				<p class="quiet">Guitar is not graded. Finish the take and it is saved.</p>
			</section>
		{:else}
			<section aria-labelledby="with">
				<h2 id="with">Playing with</h2>
				<ul class="sources">
					<li class:active={source === 'midi'}>
						<span class="what">MIDI {isRhythm ? 'pad' : 'keyboard'}</span>
						<span class="how">{midiText}</span>
						{#if midi.state === 'idle' || midi.state === 'empty' || midi.state === 'blocked'}
							<Button size="sm" onclick={() => input?.connectMidi()}>
								{midi.state === 'idle' ? 'Connect' : 'Look again'}
							</Button>
						{/if}
					</li>
					<li class:active={source === 'keyboard'}>
						<span class="what">Computer keyboard</span>
						<span class="how">{isRhythm ? 'F is left, J is right' : 'Home row, A is the lowest C'}</span>
					</li>
					<li class:active={source === 'pointer'}>
						<span class="what">On-screen {isRhythm ? 'pads' : 'keys'}</span>
						<span class="how">Click or tap</span>
					</li>
				</ul>
			</section>
		{/if}

		{#if next}
			<div class="next">
				<span class="label">Next drill</span>
				<LinkButton
					href={resolve(`/(app)/play?drill=${next.id}`)}
					variant={outcome && !playing ? 'primary' : 'default'}>
					{next.title}
				</LinkButton>
			</div>
		{/if}
		<a class="back" href={resolve('/(app)/saved')}>Back to Saved</a>
	</aside>
</main>

<style>
	main {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-8) var(--fc-space-8);
		/* Fills the page rather than fitting its content, so a wide keyboard scrolls instead of widening the page. */
		width: 100%;
		max-width: 73.75rem;
		margin: 0 auto;
		padding: var(--fc-space-6) var(--fc-space-8) var(--fc-space-12);
	}

	main[hidden] {
		display: none;
	}

	.stage {
		display: flex;
		flex: 999 1 38rem;
		flex-direction: column;
		gap: var(--fc-space-6);
		min-width: 0;
	}

	aside {
		display: flex;
		flex: 1 1 17rem;
		flex-direction: column;
		gap: var(--fc-space-4);
		min-width: 0;
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	h1 {
		margin: 0;
		font: 500 2.125rem / 1.1 var(--fc-font-title);
	}

	h2 {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 500;
	}

	p {
		margin: 0;
	}

	nav,
	.note,
	.quiet,
	.instrument p {
		color: var(--fc-muted);
	}

	nav,
	.instrument p,
	.quiet {
		font-size: var(--fc-text-sm);
	}

	a {
		color: var(--fc-accent);
	}

	.note {
		max-width: 65ch;
	}

	.instrument .credit {
		font-size: var(--fc-text-xs);
	}

	.strip {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bar-width, 12.5rem)), 1fr));
		gap: var(--fc-space-3) var(--fc-space-4);
	}

	.bar {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
		min-width: 0;
	}

	.bar-name {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	ol,
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.bar ol {
		display: flex;
		gap: var(--fc-space-1);
	}

	.bar li {
		display: flex;
		flex: 1 1 0;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		min-width: 0;
		padding: var(--fc-space-2) 2px;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		color: var(--fc-muted);
		transition:
			border-color 120ms,
			background-color 120ms,
			color 120ms;
	}

	.hand-row {
		display: flex;
		align-items: center;
		gap: var(--fc-space-1);
	}

	.hand-row ol {
		flex: 1 1 auto;
		min-width: 0;
	}

	/* The left hand's notes differ in edge as well as color, so the hands are told apart without color. */
	.bar li.left {
		border-style: dashed;
		border-color: var(--fc-purple);
	}

	.bar li.now {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
		color: var(--fc-fg);
	}

	.bar li.right,
	.bar li.off {
		background: var(--fc-raised);
		color: var(--fc-fg);
	}

	.name {
		font-weight: 500;
		white-space: nowrap;
	}

	.detail,
	.timing {
		font: var(--fc-text-xs) var(--fc-font-mono);
	}

	.detail {
		color: var(--fc-muted);
	}

	/* A grade settles in under its note as it lands. */
	.right .timing,
	.off .timing {
		animation: arrive var(--fc-base) var(--fc-ease) both;
	}

	.right .timing {
		color: var(--fc-cyan);
	}

	.off .timing {
		color: var(--fc-red);
	}

	.now:not(.right, .off) .timing {
		color: var(--fc-accent);
	}

	.grids {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		--fc-step-height: 2rem;
	}

	.grid-bar {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
		min-width: 0;
	}

	.grid-bar[hidden] {
		display: none;
	}

	.grid-row {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
	}

	.grid-row > :global(ol) {
		flex: 1 1 auto;
		min-width: 0;
	}

	.hand {
		min-width: 1.5rem;
		font-family: var(--fc-font-ui);
		font-weight: 600;
		text-align: center;
	}

	.hand.left {
		color: var(--fc-purple);
	}

	.hand.right {
		color: var(--fc-cyan);
	}

	.hands {
		font-weight: 500;
	}

	.grid-bar,
	.stats > div,
	[role='status'] > p {
		animation: arrive var(--fc-base) var(--fc-ease) both;
	}

	.stats > div:nth-child(2) {
		animation-delay: 60ms;
	}

	.stats > div:nth-child(3) {
		animation-delay: 120ms;
	}

	/* The count and the beat number tick over rather than swap. */
	.tick {
		display: inline-block;
		animation: tick var(--fc-fast) var(--fc-ease) both;
	}

	@keyframes tick {
		from {
			opacity: 0.4;
			translate: 0 -0.2rem;
		}
	}

	.transport {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-3) var(--fc-space-4);
		padding: var(--fc-space-3) var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.position {
		min-width: 7.5rem;
		font: 0.9375rem var(--fc-font-mono);
	}

	.tempo {
		display: flex;
		align-items: center;
		gap: var(--fc-space-1);
	}

	.tempo button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: var(--fc-control);
		height: var(--fc-control);
		padding: 0;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		font-size: var(--fc-text-sm);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			scale var(--fc-fast) var(--fc-ease);
	}

	.tempo button:active:not(:disabled) {
		scale: 0.94;
	}

	.tempo button:hover:not(:disabled) {
		background: var(--fc-raised);
	}

	.tempo button:disabled {
		border-color: var(--fc-line);
		color: var(--fc-muted);
		cursor: default;
	}

	.tempo .reset {
		margin-left: var(--fc-space-1);
		padding: 0 var(--fc-space-2);
		border-color: var(--fc-line);
	}

	.bpm {
		min-width: 4.5rem;
		font: 0.9375rem var(--fc-font-mono);
		text-align: center;
	}

	.switches {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-1) var(--fc-space-4);
		margin-left: auto;
	}

	.warning {
		padding: var(--fc-space-3) var(--fc-space-4);
		border: 1px solid var(--fc-red);
		border-radius: var(--fc-radius-lg);
	}

	.instrument {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		min-width: 0;
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-raised);
		--fc-key-height: 10.5rem;
	}

	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	[role='status'] {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		font-size: 0.875rem;
	}

	[role='status'] > :global(.btn) {
		align-self: flex-start;
	}

	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-3) var(--fc-space-6);
	}

	.stats div {
		display: flex;
		flex-direction: column;
	}

	.value {
		font: 1.25rem var(--fc-font-mono);
	}

	.label {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.sources {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	.sources li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 2px var(--fc-space-2);
		padding: var(--fc-space-2) var(--fc-space-3);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		font-size: 0.875rem;
		transition: border-color 120ms;
	}

	.sources li.active {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
	}

	.what {
		flex: 1 1 100%;
	}

	.how {
		flex: 1 1 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.next {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--fc-space-1);
	}

	.back {
		font-size: var(--fc-text-sm);
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-4) var(--fc-space-4) var(--fc-space-8);
		}

		.switches {
			margin-left: 0;
		}

		/* Two bars to a row, so the keys stay in reach under the notes. */
		.strip {
			--bar-width: 9rem;
			gap: var(--fc-space-2);
		}

		.tempo button,
		.transport :global(.btn) {
			min-width: var(--fc-control-touch);
			height: var(--fc-control-touch);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bar li,
		.sources li,
		.tempo button {
			transition: none;
		}

		.timing,
		.grid-bar,
		.stats > div,
		[role='status'] > p,
		.tick {
			animation: none !important;
		}
	}
</style>
