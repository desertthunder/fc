<script lang="ts">
	import { resolve } from '$app/paths';
	import { SAMPLE_COLLECTIONS, SAMPLE_REPOSITORY } from '#lib/samples.js';
</script>

<svelte:head>
	<title>Credits: practice</title>
	<meta name="description" content="The recordings and other work this site uses, and their licenses." />
</svelte:head>

<!-- eslint-disable svelte/no-navigation-without-resolve -- every link on this page goes to another site -->
<main>
	<div class="intro">
		<h1>Credits</h1>
		<p>Everything this site uses from other people, who made it, and its license.</p>
	</div>

	<section aria-labelledby="sounds">
		<h2 id="sounds">Sounds</h2>
		<p>
			The recorded sounds come from the <a href={SAMPLE_REPOSITORY}>audio files collected for Tone.js</a>, the Web Audio
			framework by Yotam Mann and contributors. Thank you to <a href="https://tonejs.github.io">Tone.js</a> for gathering
			them and keeping them available. The metronome and the bass are made in the browser and are not recordings.
		</p>
		<ul>
			{#each SAMPLE_COLLECTIONS as collection (collection.id)}
				<li>
					<h3>{collection.title}</h3>
					<dl>
						<div>
							<dt>By</dt>
							<dd>{collection.author}</dd>
						</div>
						<div>
							<dt>License</dt>
							<dd><a href={collection.licenseUrl} rel="license">{collection.license}</a></dd>
						</div>
						<div>
							<dt>From</dt>
							<dd><a href={collection.source}>{collection.source.replace('https://', '')}</a></dd>
						</div>
						<div>
							<dt>Used for</dt>
							<dd>{collection.usedFor}</dd>
						</div>
						<div>
							<dt>Changes</dt>
							<dd>{collection.changes}</dd>
						</div>
						<div>
							<dt>Files</dt>
							<dd>{collection.files.length} recordings</dd>
						</div>
					</dl>
				</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="oblique">
		<h2 id="oblique">Oblique Strategies</h2>
		<p>
			The cards on the <a href={resolve('/(app)/oblique')}>Oblique page</a> are Oblique Strategies by Brian Eno and
			Peter Schmidt, first published in 1975. Their words belong to Brian Eno and the estate of Peter Schmidt. The list
			comes from
			<a href="https://github.com/joelparkerhenderson/oblique-strategies">Joel Parker Henderson's collection</a>. The
			deck itself is sold at <a href="https://enoshop.co.uk/products/oblique-strategies">Brian Eno's shop</a>.
		</p>
	</section>

	<section aria-labelledby="rest">
		<h2 id="rest">Everything else</h2>
		<p>
			Each concept cites its own sources at the end of its page. Fonts, icons and everything else are on the
			<a href="https://functionalcomposer.dev/credits">functional composer credits page</a>, and the code is in the
			<a href="https://github.com/desertthunder/fc">source</a>.
		</p>
	</section>
</main>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-8);
		width: 100%;
		max-width: 45rem;
		margin: 0 auto;
		padding: var(--fc-space-8);
		box-sizing: border-box;
	}

	.intro,
	section {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	h2 {
		margin: 0;
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	h3 {
		margin: 0;
		font-size: var(--fc-text-lg);
		font-weight: 500;
	}

	p,
	ul,
	dl,
	dd {
		margin: 0;
	}

	p {
		color: var(--fc-muted);
	}

	a {
		color: var(--fc-accent);
		overflow-wrap: anywhere;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		padding: 0;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	dl {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
	}

	dl div {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--fc-space-4);
	}

	dt {
		flex: 0 0 5.5rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	dd {
		flex: 1 1 16rem;
		min-width: 0;
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-4);
		}
	}
</style>
