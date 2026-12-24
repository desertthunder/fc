<script lang="ts">
	import { Button, Notice, Select } from '@fc/ui';
	import { onMount } from 'svelte';
	import InputNotice from '#lib/InputNotice.svelte';
	import LevelMeter from '#lib/LevelMeter.svelte';
	import NotesToggle from '#lib/NotesToggle.svelte';
	import { fm1 } from '#lib/fm1-link.svelte.js';
	import { Recorder } from '#lib/recorder.svelte.js';
	import { library, type TakeProblem } from '#lib/take-library.svelte.js';
	import TakeList from '#lib/TakeList.svelte';
	import { writeLength } from '#lib/take-text.js';
	import Waveform from '#lib/Waveform.svelte';

	/** How many bars the moving waveform has. */
	const LIVE_BARS = 90;

	const PROBLEMS: Record<TakeProblem, { title: string; text: string }> = {
		full: {
			title: 'There is no room left',
			text: 'The take holds what was recorded until then. Save takes as WAV files and delete them here to make room.'
		},
		'no-room': {
			title: 'There is no room left',
			text: 'Nothing was recorded. Save takes as WAV files and delete them here to make room.'
		},
		long: { title: 'The take ended', text: 'It is as long as a WAV file can be. Press Record to go on in a new take.' },
		storage: {
			title: 'The takes cannot be opened',
			text: 'This browser does not let the site keep files. Leave the private window, or allow the site to save data.'
		},
		notes: {
			title: 'The notes were not saved',
			text: 'They stay with the take until you leave the Record tab. Press Save MIDI to keep them.'
		},
		record: { title: 'The take was not saved', text: 'The browser did not let the site write the file. Try again.' },
		open: { title: 'The take could not be opened', text: 'It may have been deleted in another tab.' },
		rename: { title: 'The take was not renamed', text: 'It may be open in another tab. Try again.' },
		remove: { title: 'The take was not deleted', text: 'It may be open in another tab. Try again.' }
	};

	const recorder = new Recorder(library);
	let isReady = $state(false);
	let canRecord = $state(true);
	let isAllowed = $state(false);
	let wantsNotes = $state(true);
	let press = $state<HTMLElement>();
	/** Whether to move the focus to Record, since the button that opened the input goes away. */
	let wantsFocus = false;

	const status = $derived(recorder.status);
	const inputState = $derived.by(() => {
		if (!canRecord) return 'unsupported';
		return recorder.hasFailed ? 'failed' : status.state;
	});
	const inputs = $derived(status.devices.map(({ id, name }) => ({ value: id, label: name })));
	const problem = $derived(library.problem && PROBLEMS[library.problem]);

	onMount(() => {
		canRecord = 'getDirectory' in (navigator.storage ?? {});
		if (canRecord) void library.load();
		void openIfAllowed();
		return () => void recorder.close();
	});

	/** Opens the input at once when the visitor allowed it before. */
	async function openIfAllowed() {
		try {
			const { state } = await navigator.permissions.query({ name: 'microphone' });
			isAllowed = state === 'granted';
			if (isAllowed && canRecord) void recorder.open();
		} catch {
			// Older browsers do not tell. The page then offers Allow.
		}
		isReady = true;
	}

	function record() {
		// An FM-1 that is linked during the take has its notes kept from then on.
		void recorder.start(wantsNotes ? (listener) => fm1.listenToNotes(listener) : undefined);
	}

	async function openOnPress() {
		wantsFocus = true;
		await recorder.open();
		if (status.state === 'listening') isAllowed = true;
	}

	$effect(() => {
		if (!recorder.isReady || !wantsFocus) return;
		wantsFocus = false;
		press?.querySelector('button')?.focus();
	});
</script>

<svelte:head>
	<title>Record · FM-1</title>
	<meta property="og:title" content="Record · FM-1" />
	<meta property="og:url" content="https://fm1.functionalcomposer.dev/record" />
</svelte:head>

<svelte:window onpointerup={() => recorder.resume()} onkeyup={() => recorder.resume()} />

<div class="page">
	<h1>Record</h1>

	<section class="recorder" aria-label="New take">
		<div class="input">
			<div class="source">
				<Select
					label="Sound from"
					items={inputs}
					placeholder="–"
					disabled={inputs.length === 0 || recorder.isRecording}
					bind:value={() => status.device ?? '', (id) => void recorder.pick(id)} />
			</div>
			<div class="meter"><LevelMeter level={recorder.level} isRunning={recorder.isRunning} /></div>
		</div>
		<div class="take">
			<!-- One button, so that it keeps the focus when it changes. -->
			<div bind:this={press} class="press" class:on={recorder.isRecording}>
				<Button
					variant="primary"
					icon={recorder.isRecording ? 'i-bi-stop-fill' : 'i-bi-record-fill'}
					disabled={!recorder.isRecording && !(recorder.isReady && library.takes)}
					onclick={() => (recorder.isRecording ? recorder.stop() : record())}>
					{recorder.isRecording ? 'Stop' : 'Record'}
				</Button>
			</div>
			<span class="time" role="timer" aria-label="Length of the take">{writeLength(recorder.seconds)}</span>
			<div class="wave"><Waveform peaks={recorder.recent} count={LIVE_BARS} tone="live" /></div>
		</div>
		<NotesToggle bind:isWanted={wantsNotes} isRecording={recorder.isRecording} />
	</section>

	{#if isReady}
		<InputNotice
			state={inputState}
			{isAllowed}
			silentInput={recorder.isSilent ? (recorder.deviceName ?? 'the input') : undefined}
			onopen={openOnPress} />
	{/if}
	{#if problem}
		<Notice tone="error" title={problem.title}>{problem.text}</Notice>
	{/if}

	{#if library.takes}
		<TakeList takes={library.takes} isRecording={recorder.isRecording} />
	{/if}
</div>

<style>
	.page {
		--fc-control: var(--fc-control-touch);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-6);
		max-width: 65rem;
		margin: 0 auto;
	}

	/* The tab above already says it, so only a screen reader needs it. */
	h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.recorder {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-4);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.input,
	.take {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-4);
	}

	.source {
		flex: 0 1 20rem;
		min-width: 0;
	}

	.meter,
	.wave {
		flex: 1 1 14rem;
		min-width: 0;
	}

	/* Record and Stop take the same room, so the time does not move. */
	.press :global(button) {
		--fc-control: 3rem;

		min-width: 7.5rem;
		font-size: var(--fc-text-md);
	}

	.on {
		--fc-accent: var(--fc-red);
	}

	.time {
		min-width: 4.5rem;
		font-size: 1.75rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 56rem) {
		.page {
			--fc-control: 2.75rem;
		}

		.source {
			flex-basis: 100%;
		}
	}

	/* The time and the level still show that the take goes on. */
	@media (prefers-reduced-motion: reduce) {
		.wave {
			display: none;
		}
	}
</style>
