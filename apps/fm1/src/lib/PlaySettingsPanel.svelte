<script lang="ts">
	import { Segmented, Select, Slider, Toggle } from '@fc/ui';
	import type { Mode } from './play-check';
	import { loopFrom, type PlaySettings } from './play-settings';
	import type { Part } from './song-parts';
	import type { PagePlays } from './song-player.svelte';

	type Props = {
		settings: PlaySettings;
		parts: { value: Part; label: string }[];
		/** How many bars the song has. */
		barCount: number;
		/** Whether an FM-1 is linked, so that what is played can be checked. */
		canCheck: boolean;
		/** Whether this browser could link one. */
		canLink: boolean;
	};

	let { settings = $bindable(), parts, barCount, canCheck, canLink }: Props = $props();

	const NO_LOOP = 'off';
	const PAGE_PLAYS: { value: PagePlays; label: string }[] = [
		{ value: 'everything', label: 'Everything' },
		{ value: 'other', label: 'The other hand' },
		{ value: 'nothing', label: 'Nothing' }
	];
	const modes = $derived<{ value: Mode; label: string; disabled?: boolean }[]>([
		{ value: 'listen', label: 'Listen' },
		{ value: 'along', label: 'Play along', disabled: !canCheck },
		{ value: 'wait', label: 'Wait for me', disabled: !canCheck }
	]);
	const HINTS: Record<Mode, string> = {
		listen: 'The song plays and nothing is checked.',
		along: 'The song runs on, and each note you play is checked.',
		wait: 'The song stops at each of your notes until you play it.'
	};
	const mode = $derived(canCheck ? settings.mode : 'listen');
	const hint = $derived.by(() => {
		if (canCheck) return HINTS[mode];
		const why = 'Play along and Wait for me check what you play, so they need ';
		return canLink ? `${why}a linked FM-1.` : `${why}a browser that can read the FM-1.`;
	});

	const bars = $derived(Array.from({ length: barCount }, (_, index) => String(index + 1)));
	const firstBars = $derived([
		{ value: NO_LOOP, label: 'No loop' },
		...bars.map((bar) => ({ value: bar, label: bar }))
	]);
	const lastBars = $derived(bars.slice((settings.loop?.from ?? 1) - 1).map((bar) => ({ value: bar, label: bar })));

	const setFirstBar = (value: string) => {
		settings.loop = value === NO_LOOP ? undefined : loopFrom(Number(value), settings.loop, barCount);
	};
	const setLastBar = (value: string) => {
		if (settings.loop) settings.loop = { ...settings.loop, to: Number(value) };
	};
</script>

<section class="settings" aria-label="Settings">
	<Segmented
		label="How it runs"
		items={modes}
		bind:value={() => mode, (value) => (settings.mode = value)}
		stacked
		{hint} />
	<Select label="You play" items={parts} bind:value={() => settings.part, (value) => (settings.part = value)} />
	<Select
		label="The page plays"
		items={PAGE_PLAYS}
		bind:value={() => settings.plays, (value) => (settings.plays = value)} />
	<Slider label="Speed" min={25} max={150} step={5} format={(value) => `${value}%`} bind:value={settings.speed} />
	<div class="loop">
		<Select
			label="Loop from bar"
			items={firstBars}
			bind:value={() => String(settings.loop?.from ?? NO_LOOP), setFirstBar} />
		<Select
			label="To bar"
			items={lastBars}
			placeholder="–"
			disabled={!settings.loop}
			bind:value={() => String(settings.loop?.to ?? ''), setLastBar} />
	</div>
	<div class="switches">
		<Toggle bind:checked={settings.hasCountIn}>Count in one bar</Toggle>
		<Toggle bind:checked={settings.hasClick}>Click</Toggle>
		<Toggle bind:checked={settings.showsOther}>Show the other hand as outlines</Toggle>
	</div>
</section>

<style>
	.settings {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--fc-space-4);
	}

	.settings :global(output) {
		font-family: var(--fc-font-ui);
	}

	.loop {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--fc-space-3);
	}

	.switches {
		display: grid;
		justify-items: start;
	}
</style>
