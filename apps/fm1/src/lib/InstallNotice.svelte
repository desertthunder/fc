<script lang="ts">
	import { Button, Notice } from '@fc/ui';
	import { onMount } from 'svelte';
	import { keepStorage } from './storage';

	/** Chrome and Edge send it when the site can be installed. TypeScript has no type for it. */
	type InstallPromptEvent = Event & { prompt(): Promise<unknown> };

	let installPrompt = $state.raw<InstallPromptEvent>();
	let isOnIos = $state(false);

	onMount(() => {
		if (matchMedia('(display-mode: standalone)').matches) {
			void keepStorage();
			return;
		}

		// An iPad says it is a Mac, and no Mac has a touch screen.
		isOnIos =
			/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

		function offerInstall(event: Event) {
			// Chrome on Android would also show a bar of its own.
			event.preventDefault();
			installPrompt = event as InstallPromptEvent;
		}

		function finishInstall() {
			installPrompt = undefined;
			void keepStorage();
		}

		addEventListener('beforeinstallprompt', offerInstall);
		addEventListener('appinstalled', finishInstall);
		return () => {
			removeEventListener('beforeinstallprompt', offerInstall);
			removeEventListener('appinstalled', finishInstall);
		};
	});

	function install() {
		// The browser takes each event once, and sends another if the visitor says no.
		void installPrompt?.prompt();
		installPrompt = undefined;
	}
</script>

{#if installPrompt}
	<div class="install">
		<Notice title="Install this app">
			Adds it to the home screen and keeps it on this device.
			{#snippet actions()}<Button onclick={install}>Install</Button>{/snippet}
		</Notice>
	</div>
{:else if isOnIos}
	<div class="install">
		<Notice title="On iPhone and iPad">Tap Share, then Add to Home Screen.</Notice>
	</div>
{/if}

<style>
	.install {
		padding: var(--fc-space-4);
	}
</style>
