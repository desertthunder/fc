<!--
	@component
	The bar at the top of every page: the row of sites, with this one open.
-->
<script lang="ts">
	import { SiteNav } from '@fc/ui';
	import { resolve } from '$app/paths';
</script>

<header>
	<SiteNav current="home" href={resolve('/')} />
</header>

<style>
	header {
		padding: 0.375rem var(--fc-space-8);
		border-bottom: 1px solid var(--fc-line);
	}

	@media (max-width: 45rem) {
		header {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
