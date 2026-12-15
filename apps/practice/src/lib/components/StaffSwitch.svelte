<!--
	@component
	The saved switch for the treble staff above guitar tab. Pass its state to a tab strip as
	`staff={practice.data.settings.staffAboveTab}`, so every strip on the site follows the one switch.
-->
<script lang="ts">
	import { Toggle } from '@fc/ui';
	import { practice } from '../practice.svelte';
	import { setStaffAboveTab } from '../progress';

	const toggle = (event: Event & { currentTarget: HTMLInputElement }) => {
		const on = event.currentTarget.checked;
		practice.update((data) => setStaffAboveTab(data, on));
	};
</script>

<Toggle checked={practice.data.settings.staffAboveTab} disabled={!practice.ready} onchange={toggle}>
	Treble staff above the tab
</Toggle>
