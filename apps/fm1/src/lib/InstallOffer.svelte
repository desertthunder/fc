<script lang="ts">
	import { Button } from '@fc/ui';
	import { onMount } from 'svelte';
	import { keepStorage } from './storage';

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

		function offerInstall() {
			installPrompt = window.installOffer;
		}

		function finishInstall() {
			installPrompt = undefined;
			void keepStorage();
		}

		offerInstall();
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
		installPrompt = window.installOffer = undefined;
	}
</script>

{#if installPrompt}
	<Button onclick={install}>Install this app</Button>
{:else if isOnIos}
	<span>To install this app, tap Share, then Add to Home Screen.</span>
{/if}
