<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Watermark from './Watermark.svelte';

	const { Story } = defineMeta({ title: 'Brand/Watermark', component: Watermark });
</script>

<Story name="Default" />
<Story name="Custom label" args={{ label: 'stepwise' }} />
