<script lang="ts">
	import { Select } from '@fc/ui';
	import type { Overlap } from '#lib/channel-rows.js';
	import { type Channel, CHANNELS, type PitchedChannel } from '#lib/lsdj-song.js';
	import type { SongSteps } from '#lib/song-steps.svelte.js';
	import Card from './Card.svelte';

	let { song }: { song: SongSteps } = $props();

	const NOT_PLAYED = 'none';
	const SOUNDS: Readonly<Record<Channel, string>> = { PU1: 'pulse', PU2: 'pulse', WAV: 'wave', NOI: 'noise' };
	const CHANNEL_CHOICES = [
		...CHANNELS.map((channel) => ({ value: channel, label: `${channel}, ${SOUNDS[channel]}` })),
		{ value: NOT_PLAYED, label: 'Not played' }
	];
	const OVERLAP_CHOICES: { value: Overlap; label: string }[] = [
		{ value: 'top', label: 'Keep the highest note' },
		{ value: 'lowest', label: 'Keep the lowest note' },
		{ value: 'chord', label: 'Play a chord' }
	];

	const trackChannels = $derived(song.fitted.trackChannels);
	const pitchedChannels = $derived(
		CHANNELS.filter(
			(channel): channel is PitchedChannel => channel !== 'NOI' && trackChannels.some((each) => each === channel)
		)
	);

	const pickChannel = (track: number, value: string) => {
		const channel = CHANNELS.find((each) => each === value);
		song.changeSettings({ trackChannels: trackChannels.map((each, index) => (index === track ? channel : each)) });
	};

	const pickOverlap = (channel: PitchedChannel, value: string) => {
		const overlap = OVERLAP_CHOICES.find((choice) => choice.value === value)?.value;
		if (overlap) song.changeSettings({ overlaps: { ...song.settings.overlaps, [channel]: overlap } });
	};
</script>

<Card title="Channels">
	{#each song.song.tracks as { name, notes }, track (track)}
		<Select
			label="{name}, {notes.length} {notes.length === 1 ? 'note' : 'notes'}"
			items={CHANNEL_CHOICES}
			bind:value={() => trackChannels[track] ?? NOT_PLAYED, (value) => pickChannel(track, value)} />
	{/each}
	{#each pitchedChannels as channel (channel)}
		<Select
			label="Overlapping notes on {channel}"
			items={OVERLAP_CHOICES}
			bind:value={() => song.settings.overlaps[channel], (value) => pickOverlap(channel, value)} />
	{/each}
	<p class="hint">
		An LSDj channel plays one note at a time. A chord is one note with a C command, which plays up to three notes in
		turn.
	</p>
	<p class="hint">A change here can renumber the phrases, which clears your done marks.</p>
</Card>
