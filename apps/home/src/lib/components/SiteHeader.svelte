<!--
	@component
	The bar at the top of every page but home: the mark and the name, linked home.
-->
<script lang="ts">
	import { RingMark } from '@fc/ui';
	import { resolve } from '$app/paths';
</script>

<header>
	<a class="brand" href={resolve('/')}>
		<span class="mark"><RingMark /></span>
		<span class="name">functional composer</span>
	</a>
</header>

<style>
	header {
		padding: var(--fc-space-3) var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: var(--fc-space-2);
		color: var(--fc-fg);
		text-decoration: none;
	}

	.mark {
		width: 1.75rem;
	}

	.name {
		font: 500 1.375rem / 1 var(--fc-font-title);
	}

	@media (max-width: 40rem) {
		header {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
