<script lang="ts">
	import { Button, Select, Toggle } from '@fc/ui';
	import { onMount } from 'svelte';
	import { fm1 } from '#lib/fm1-link.svelte.js';
	import { keepAwake } from '#lib/keep-awake.js';
	import { saveFile } from '#lib/save-file.js';
	import { ScreenLink } from '#lib/screen-link.svelte.js';
	import { SCREEN_SIZE } from '#lib/screen-picture.js';
	import {
		FIRST_SETTINGS,
		loadScreenSettings,
		PICTURE_SIZES,
		saveScreenSettings,
		SCREEN_SIZES
	} from '#lib/screen-settings.js';
	import ScreenNotice from '#lib/ScreenNotice.svelte';

	let settings = $state({ ...FIRST_SETTINGS });
	let screen = $state.raw<ScreenLink>();
	let canvas = $state<HTMLCanvasElement>();
	let stage = $state<HTMLElement>();
	let canGoFull = $state(false);
	let canKeepAwake = $state(false);
	/** The frame that will show what was painted since the last one. */
	let frame: number | undefined;

	const hasPicture = $derived(screen?.hasPicture ?? false);
	/** The width of the screen in CSS pixels, when it does not follow the window. */
	const width = $derived(settings.size === 'fit' ? undefined : `${Number(settings.size) * SCREEN_SIZE}px`);

	onMount(() => {
		try {
			settings = loadScreenSettings(localStorage);
		} catch {
			// Reading `localStorage` throws where the browser blocks it.
		}
		canGoFull = document.fullscreenEnabled;
		canKeepAwake = 'wakeLock' in navigator;
		const link = new ScreenLink(() => (frame ??= requestAnimationFrame(show)));
		screen = link;
		followPage();
		void link.openIfAllowed();
		return () => {
			link.close();
			if (frame !== undefined) cancelAnimationFrame(frame);
		};
	});

	$effect(() => screen?.follow(fm1.device));
	$effect(() => {
		if (hasPicture && settings.isKeptAwake && canKeepAwake) return keepAwake();
	});

	function show() {
		frame = undefined;
		if (screen) canvas?.getContext('2d')?.putImageData(new ImageData(screen.picture.data, SCREEN_SIZE), 0, 0);
	}

	/** A page that nobody sees asks for nothing, so the FM-1 stops sending. */
	function followPage() {
		screen?.watch(document.visibilityState === 'visible');
	}

	function keepSettings() {
		try {
			saveScreenSettings(localStorage, settings);
		} catch {
			// As above.
		}
	}

	function savePicture() {
		if (!canvas) return;
		// What came since the last frame is in the picture too.
		show();
		const size = settings.pictureSize === 'own' ? SCREEN_SIZE : Math.round(canvas.clientWidth);
		const picture = document.createElement('canvas');
		picture.width = picture.height = size;
		const context = picture.getContext('2d');
		if (!context) return;
		context.imageSmoothingEnabled = !settings.isSharp;
		context.drawImage(canvas, 0, 0, size, size);
		const now = new Date();
		const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map((part) => String(part).padStart(2, '0'));
		const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0'));
		picture.toBlob((file) => file && saveFile(file, `fm1-screen-${day.join('-')}-${time.join('')}.png`));
	}
</script>

<svelte:head>
	<title>Screen · FM-1</title>
	<meta property="og:title" content="Screen · FM-1" />
	<meta property="og:url" content="https://fm1.functionalcomposer.dev/screen" />
</svelte:head>

<svelte:document onvisibilitychange={followPage} />

<div class="page">
	<h1>Screen</h1>

	<div class="view" class:fit={!width}>
		<div
			class="stage"
			bind:this={stage}
			style:width
			role="img"
			aria-label={hasPicture ? "The FM-1's screen" : "The FM-1's screen, empty"}>
			<canvas
				bind:this={canvas}
				class:sharp={settings.isSharp}
				class:empty={!hasPicture}
				width={SCREEN_SIZE}
				height={SCREEN_SIZE}></canvas>
		</div>
		<div class="actions">
			{#if canGoFull}
				<Button variant="primary" disabled={!hasPicture} onclick={() => void stage?.requestFullscreen()}>
					Full screen
				</Button>
			{/if}
			<Button disabled={!hasPicture} onclick={savePicture}>Save a picture</Button>
		</div>
	</div>

	<div class="side">
		{#if screen}<ScreenNotice {screen} />{/if}
		<Select
			label="Size"
			items={[...SCREEN_SIZES]}
			bind:value={
				() => settings.size,
				(size) => {
					settings.size = size;
					keepSettings();
				}
			} />
		<Select
			label="Size of a saved picture"
			items={[...PICTURE_SIZES]}
			bind:value={
				() => settings.pictureSize,
				(size) => {
					settings.pictureSize = size;
					keepSettings();
				}
			} />
		<div class="toggles">
			<Toggle bind:checked={settings.isSharp} onchange={keepSettings}>Sharp pixels</Toggle>
			{#if canKeepAwake}
				<Toggle bind:checked={settings.isKeptAwake} onchange={keepSettings}>Keep this device awake</Toggle>
			{/if}
		</div>
		<section>
			<h2>Works with</h2>
			<p>
				Backline 0.2 and later, and firmware that sends its screen in the
				<a href="https://github.com/pfkellogg/fm1_open/tree/screen-out/screen_mirror" rel="external">
					FM-1 Big Screen
				</a>
				or <a href="https://github.com/charlesvestal/fm1-base" rel="external">fm1-base</a> format. The stock firmware does
				not send it.
			</p>
		</section>
	</div>
</div>

<style>
	.page {
		--fc-control: var(--fc-control-touch);

		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-6) var(--fc-space-8);
		max-width: 80rem;
		margin: 0 auto;
	}

	/* The tab above already says it, so only a screen reader needs it. */
	h1 {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.view {
		display: grid;
		gap: var(--fc-space-3);
		max-width: 100%;
	}

	/* As large as fits between the tabs and the footer, with the buttons in view. */
	.fit {
		flex: 0 1 max(15rem, calc(100dvh - 14rem));
		min-width: 0;
	}

	.stage {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		max-width: 100%;
		background: #000;
	}

	canvas {
		width: 100%;
		aspect-ratio: 1;
	}

	.stage:fullscreen canvas {
		width: min(100vw, 100vh);
	}

	.sharp {
		image-rendering: pixelated;
	}

	.empty {
		visibility: hidden;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-2);
	}

	.side {
		display: grid;
		flex: 1 1 18rem;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--fc-space-4);
		max-width: 26rem;
	}

	.toggles {
		display: grid;
		justify-items: start;
	}

	section {
		padding-top: var(--fc-space-3);
		border-top: 1px solid var(--fc-line);
		font-size: var(--fc-text-sm);
	}

	h2 {
		margin: 0 0 var(--fc-space-1);
		font-size: var(--fc-text-sm);
		font-weight: 600;
	}

	p {
		margin: 0;
		line-height: 1.5;
	}

	a {
		color: var(--fc-accent);
	}
</style>
