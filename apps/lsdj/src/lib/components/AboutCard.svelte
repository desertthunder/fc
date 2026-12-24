<script lang="ts">
	import Card from './Card.svelte';
</script>

<Card title="Good to know">
	<ul>
		<li>Your MIDI file is read in this browser. It is not uploaded.</li>
		<li>This page is written for LSDj 9.4.2. Older versions can show notes and drums differently.</li>
		<li>
			The snare settings and the hi-hat note come from the LSDj manual. The hi-hat's ENV. and the kick, tom and open hat
			settings are starting points to tune by ear.
		</li>
		<li>Play is for checking the notes. It does not sound like a Game Boy.</li>
		<li>Save often in LSDj, with LOAD/SAVE SONG in the Project screen.</li>
	</ul>
</Card>

<style>
	ul {
		display: grid;
		gap: var(--fc-space-2);
		max-width: 75ch;
		margin: 0;
		padding-left: 1.25rem;
	}
</style>
