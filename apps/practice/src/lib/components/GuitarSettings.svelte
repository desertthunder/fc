<!--
	@component
	The guitar view's switches, beside the player: the tuning with a button for the tuner, a left-handed board, note names, stroke marks and the
	find the note switches. Every switch is saved.
-->
<script lang="ts">
	import { NOTE_NAMES_SHARP, type NoteNames, type Tuning, TUNINGS } from '@fc/theory';
	import { Button, Toggle } from '@fc/ui';
	import { practice } from '../practice.svelte';
	import { openStrings } from '../guitar';
	import { type GuitarSettings, setGuitar } from '../progress';
	import StaffSwitch from './StaffSwitch.svelte';

	type Props = {
		/** The drill is written as tab, so the notation switches apply. */
		tab: boolean;
		/** The drill marks pick strokes. */
		strokes: boolean;
		names?: NoteNames;
		/** The drill's tuning. Defaults to standard. */
		tuning?: Tuning;
		/** The drill is a find the note drill, so its switches apply. */
		find?: boolean;
		/** The find switches wait while a take plays, since sharps and flats change the notes asked. */
		playing?: boolean;
		/** Open the tuner. */
		ontune: () => void;
	};

	let {
		tab,
		strokes,
		names = NOTE_NAMES_SHARP,
		tuning = TUNINGS.guitar,
		find = false,
		playing = false,
		ontune
	}: Props = $props();

	const settings = $derived(practice.data.settings.guitar);
	const open = $derived(openStrings(tuning, names));

	const set = (name: keyof GuitarSettings) => (event: Event & { currentTarget: HTMLInputElement }) => {
		const on = event.currentTarget.checked;
		practice.update((data) => setGuitar(data, { [name]: on }));
	};
</script>

<section aria-labelledby="guitar">
	<h2 id="guitar">Guitar</h2>
	<p class="tuning"><span>{tuning.name} tuning</span><span>{open}</span></p>
	<div><Button onclick={ontune}>Tune</Button></div>
	<div class="switches">
		<Toggle checked={settings.leftHanded} disabled={!practice.ready} onchange={set('leftHanded')}>Left-handed</Toggle>
		<Toggle checked={settings.dotNames} disabled={!practice.ready} onchange={set('dotNames')}>
			Note names on the dots
		</Toggle>
	</div>
</section>

{#if tab && strokes}
	<section aria-labelledby="picking">
		<h2 id="picking">Picking</h2>
		<Toggle checked={settings.strokes} disabled={!practice.ready} onchange={set('strokes')}>Stroke marks in tab</Toggle>
	</section>
{/if}

{#if find}
	<section aria-labelledby="find">
		<h2 id="find">Find the note</h2>
		<div class="switches">
			<Toggle checked={settings.showPlace} disabled={!practice.ready} onchange={set('showPlace')}>
				Show the place on beat 3
			</Toggle>
			<Toggle checked={settings.accidentals} disabled={!practice.ready || playing} onchange={set('accidentals')}>
				Sharps and flats
			</Toggle>
		</div>
	</section>
{/if}

{#if tab}
	<section aria-labelledby="notation">
		<h2 id="notation">Notation</h2>
		<div class="switches">
			<StaffSwitch />
			<Toggle checked={settings.tabNames} disabled={!practice.ready} onchange={set('tabNames')}>
				Note names under the tab
			</Toggle>
		</div>
	</section>
{/if}

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	h2 {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.tuning {
		display: flex;
		justify-content: space-between;
		gap: var(--fc-space-3);
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.tuning span:last-child {
		color: var(--fc-fg);
		word-spacing: 0.2em;
	}

	.switches {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
	}
</style>
