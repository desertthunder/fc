<script lang="ts">
	const colors = [
		'bg',
		'raised',
		'line',
		'edge',
		'fg',
		'muted',
		'blue',
		'blue-light',
		'sky',
		'cyan',
		'purple',
		'pink',
		'red',
		'green'
	];
	const sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
	const spaces = ['1', '2', '3', '4', '6', '8', '12', '16'];
	const radii = ['radius-sm', 'radius', 'radius-lg'];
</script>

<div class="sheet">
	<section>
		<h2>Color</h2>
		<ul class="swatches">
			{#each colors as name (name)}
				<li><span class="chip" style:background="var(--fc-{name})"></span><code>--fc-{name}</code></li>
			{/each}
		</ul>
	</section>

	<section>
		<h2>Type</h2>
		<p class="title">functional composer</p>
		{#each sizes as size (size)}
			<p style:font-size="var(--fc-text-{size})"><code>--fc-text-{size}</code> Riffs, beats and tones</p>
		{/each}
	</section>

	<section>
		<h2>Space</h2>
		{#each spaces as n (n)}
			<p class="row"><span class="bar" style:width="var(--fc-space-{n})"></span><code>--fc-space-{n}</code></p>
		{/each}
	</section>

	<section>
		<h2>Shape</h2>
		<div class="shapes">
			{#each radii as name (name)}
				<div class="shape" style:border-radius="var(--fc-{name})"><code>--fc-{name}</code></div>
			{/each}
		</div>
	</section>
</div>

<style>
	.sheet {
		display: grid;
		gap: var(--fc-space-8);
		width: min(90vw, 44rem);
		padding: var(--fc-space-6);
	}

	h2 {
		margin: 0 0 var(--fc-space-3);
		font: 500 var(--fc-text-sm) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	p {
		margin: 0 0 var(--fc-space-2);
	}

	code {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
		margin-right: var(--fc-space-3);
	}

	.title {
		font: 500 var(--fc-text-2xl) / 1 var(--fc-font-title);
		margin-bottom: var(--fc-space-4);
	}

	.swatches {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: var(--fc-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.swatches li,
	.row {
		display: flex;
		align-items: center;
		gap: var(--fc-space-3);
	}

	.chip {
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
	}

	.bar {
		height: 0.75rem;
		background: var(--fc-blue);
	}

	.shapes {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-4);
	}

	.shape {
		display: grid;
		place-items: center;
		width: 9rem;
		height: 5rem;
		border: 1px solid var(--fc-edge);
	}
</style>
