<script lang="ts">
	import { Button, Dialog, Notice, Select } from '@fc/ui';
	import { fm1 } from './fm1-link.svelte';
	import Fm1Keys from './Fm1Keys.svelte';
	import { type LayoutName, LAYOUTS } from './key-layouts';
	import { writePitch } from './next-line';
	import { KEY_COUNT } from './note-map';

	const setup = $derived(fm1.setup);
	const step = $derived(setup.step === 'done' ? 4 : setup.step);
	/** Whether the keys were pressed, and not taken from a layout. */
	const hasPressed = $derived(setup.map !== undefined);
	const layout = $derived(step === 4 && fm1.keys.layout !== 'heard' ? fm1.keys.layout : '');

	const result = $derived.by(() => {
		if (!hasPressed) return `Keys set up for ${LAYOUTS.find(({ value }) => value === layout)?.label}.`;
		if (setup.map?.octaveStep === 0)
			return 'Keys set up. The octave buttons do not move the notes, so the page will not ask for them.';
		return 'Keys set up. Press OCT − once to go back to the middle octave.';
	});

	const steps = [
		{ title: 'Press the lowest key', text: 'The key on the far left. Both OCT lights must be off.' },
		{ title: 'Press the highest key', text: 'The key on the far right.' },
		{
			title: 'Press OCT + once, then the lowest key again',
			text: 'This shows how far an octave button moves the keys. If the note stays the same, the page stops asking for octave presses and shows far notes an octave off.'
		}
	];
	const heard = $derived(setup.lowest === undefined ? '' : `Heard ${writePitch(setup.lowest)} from ${setup.device}.`);
	/** What a screen reader says after each press. */
	const progress = $derived.by(() => {
		if (step === 4) return result;
		if (setup.problem) return setup.problem;
		if (step === 1) return '';
		return `${step === 2 ? `${heard} ` : ''}Step ${step}: ${steps[step - 1].title}.`;
	});

	$effect(() => {
		if (step === 1 && fm1.isSettingUp) return fm1.expectNotes();
	});
</script>

<Dialog
	wide
	title="Set up keys"
	description="Each firmware sends different notes for the same keys. Press three things and the page learns yours. Do this once for each firmware."
	bind:open={() => fm1.isSettingUp, (open) => open || fm1.closeSetup()}>
	<p class="progress" role="status">{progress}</p>
	{#if step === 4}
		<p class="done" aria-hidden="true">{result}</p>
	{:else}
		<ol>
			{#each steps as { title, text }, index (title)}
				{@const number = index + 1}
				<li class={{ now: number === step, past: number < step }} aria-current={number === step ? 'step' : undefined}>
					<span class="number" aria-hidden="true">
						{#if number < step}<span class="i-bi-check-lg"></span>{:else}{number}{/if}
					</span>
					<div class="step">
						<span class="title">{title}</span>
						<span class="text">{text}</span>
						{#if number === 1 && heard}<span>{heard}</span>{/if}
						{#if number === step}
							{#if setup.problem}<span class="problem">{setup.problem}</span>{/if}
							<Fm1Keys asked={step === 2 ? KEY_COUNT - 1 : 0} />
						{/if}
					</div>
				</li>
			{/each}
		</ol>
		{#if step === 1 && fm1.isSilent}
			<Notice tone="warning" title="No notes from the FM-1 yet">
				Some firmware sends notes only when its MIDI out setting is on. Check that setting.
			</Notice>
		{/if}
	{/if}

	<div class="layout">
		<Select
			label="Or pick a layout"
			items={[...LAYOUTS]}
			disabled={!fm1.canPickLayout}
			bind:value={() => layout, (value) => fm1.pickLayout(value as LayoutName)} />
	</div>

	{#snippet actions()}
		{#if step > 1}<Button variant="quiet" onclick={() => fm1.openSetup()}>Start again</Button>{/if}
		<Button variant={step === 4 ? 'primary' : undefined} onclick={() => fm1.closeSetup()}>
			{step === 4 ? 'Done' : 'Cancel'}
		</Button>
	{/snippet}
</Dialog>

<style>
	ol {
		--fm1-keys-height: 6.5rem;

		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		gap: var(--fc-space-3);
		padding: var(--fc-space-3) 0;
		border-top: 1px solid var(--fc-line);
	}

	.number {
		display: grid;
		flex: none;
		place-items: center;
		box-sizing: border-box;
		width: 1.75rem;
		height: 1.75rem;
		border: 1px solid var(--fc-edge);
		border-radius: 50%;
		color: var(--fc-muted);
		font-weight: 600;
	}

	.now .number {
		border-color: var(--fc-blue-light);
		background: var(--fc-blue-light);
		color: var(--fc-on-light);
	}

	.past .number {
		border-color: var(--fc-green);
		background: var(--fc-green);
		color: var(--fc-on-light);
	}

	.step {
		display: grid;
		flex: 1;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-1);
		min-width: 0;
	}

	.step > :global(.keys) {
		margin: var(--fc-space-2) 4px 4px;
	}

	.progress {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.title {
		font-weight: 600;
	}

	.text,
	li:not(.now, .past) .title {
		color: var(--fc-muted);
	}

	.problem {
		color: var(--fc-yellow);
	}

	.done {
		margin: 0;
	}

	.layout {
		max-width: 16rem;
		margin-top: var(--fc-space-4);
	}
</style>
