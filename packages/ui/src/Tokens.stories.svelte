<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Tokens from './stories/Tokens.svelte';

	const { Story } = defineMeta({ title: 'Foundation/Tokens', component: Tokens });
</script>

<Story name="All" />
