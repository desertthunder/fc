<script lang="ts">
	import { Button, Notice } from '@fc/ui';
	import { onMount } from 'svelte';

	const HOUR = 60 * 60 * 1000;

	let isReady = $state(false);
	let isReloading = false;
	let registration: ServiceWorkerRegistration | undefined;

	onMount(() => {
		// Missing on an address without https.
		const workers = navigator.serviceWorker as ServiceWorkerContainer | undefined;
		if (!workers) return;

		const listeners = new AbortController();
		const { signal } = listeners;
		/** The first worker to take a page over belongs to the version the page came from. */
		let hasWorker = workers.controller !== null;

		workers.addEventListener(
			'controllerchange',
			() => {
				if (isReloading) location.reload();
				else if (hasWorker) isReady = true;
				hasWorker = true;
			},
			{ signal }
		);

		function check() {
			// It fails with no connection, and the next check tries again.
			registration?.update().catch(() => {});
		}

		function showWaiting() {
			if (registration?.waiting && workers?.controller) isReady = true;
		}

		function watchInstall() {
			registration?.installing?.addEventListener('statechange', showWaiting, { signal });
		}

		void workers.ready.then((ready) => {
			if (signal.aborted) return;
			registration = ready;
			// The first visit and a hard reload leave the page without a worker, and then a new version would not wait.
			if (!workers.controller) ready.active?.postMessage('claim');
			showWaiting();
			watchInstall();
			ready.addEventListener('updatefound', watchInstall, { signal });
		});

		// The browser looks for a new version only when a page loads, and an installed app can stay open for days.
		const timer = setInterval(check, HOUR);
		document.addEventListener(
			'visibilitychange',
			() => {
				if (document.visibilityState === 'visible') check();
			},
			{ signal }
		);

		return () => {
			listeners.abort();
			clearInterval(timer);
		};
	});

	function reload() {
		const waiting = registration?.waiting;
		// Another page may have switched to the new version already.
		if (!waiting) return location.reload();
		isReloading = true;
		waiting.postMessage('activate');
	}
</script>

{#if isReady}
	<div class="update">
		<Notice>
			A new version is ready
			{#snippet actions()}<Button onclick={reload}>Reload</Button>{/snippet}
		</Notice>
	</div>
{/if}

<style>
	/* It stays in view on a long page and never moves what is above it. */
	.update {
		position: sticky;
		bottom: var(--fc-space-4);
		z-index: 1;
		padding: 0 var(--fc-space-4);
	}
</style>
