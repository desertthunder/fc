<script lang="ts" module>
	/**
	 * What a key can be marked as.
	 *
	 * - `next`: play this now
	 * - `chord`: part of the chord being played
	 * - `right` and `wrong`: how the last note on this key was graded
	 * - `scale`: belongs to the scale or drill, shown as a dot
	 * - `root` and `tone`: a note a figure points out, its label in a badge: square for the root, round for the rest
	 * - `leftHand` and `rightHand`: play this now, with that hand. Its label sits in a badge: a square on a purple key
	 *   for the left hand, a circle on a blue key for the right, so the hands differ in shape as well as color
	 */
	export type KeyMark = 'next' | 'chord' | 'right' | 'wrong' | 'scale' | 'root' | 'tone' | 'leftHand' | 'rightHand';

	const NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
	const BLACK = new Set([1, 3, 6, 8, 10]);

	const isBlack = (midi: number) => BLACK.has(((midi % 12) + 12) % 12);
	/** Spoken name of a key, such as "C sharp 4". Middle C (60) is C4. */
	const keyName = (midi: number) => `${NAMES[((midi % 12) + 12) % 12]} ${Math.floor(midi / 12) - 1}`;
</script>

<script lang="ts">
	type Props = {
		/** Names the keyboard for screen readers. */
		label?: string;
		/** Lowest and highest MIDI notes shown. Defaults to C2 to C6. */
		from?: number;
		to?: number;
		/** Marks by MIDI note. */
		marks?: Readonly<Record<number, KeyMark>>;
		/** MIDI notes held down right now, from any source. */
		pressed?: readonly number[];
		/** Text to print on keys, by MIDI note: a note name, a scale degree, a finger number. */
		labels?: Readonly<Record<number, string>>;
		/** Called when a key is clicked, tapped, or played with Enter or Space. */
		onpress?: (midi: number) => void;
		onrelease?: (midi: number) => void;
		/** Notes to keep in view when the keys scroll sideways, such as the ones to play next. */
		follow?: readonly number[];
	};

	let {
		label = 'Piano keyboard',
		from = 36,
		to = 84,
		marks = {},
		pressed = [],
		labels = {},
		onpress,
		onrelease,
		follow = []
	}: Props = $props();

	const keys = $derived(Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i));
	const whites = $derived(keys.filter((midi) => !isBlack(midi)));
	/** Each black key with the number of white keys to its left, which is where its centre sits. */
	const blacks = $derived(
		keys.filter(isBlack).map((midi) => ({ midi, position: whites.filter((white) => white < midi).length }))
	);

	/** Keys held by this component's own pointer or keyboard, so each press gets exactly one release. */
	let held = $state<number[]>([]);
	/** The one key in the tab order. Arrow keys move it. */
	let cursor = $state<number | null>(null);
	const tabStop = $derived(cursor !== null && cursor >= from && cursor <= to ? cursor : (keys[0] ?? null));
	const isDown = (midi: number) => pressed.includes(midi) || held.includes(midi);

	let root = $state<HTMLElement>();

	/**
	 * Scrolls the keys sideways, when they do not fit, so the followed notes are in the middle. Only the keyboard
	 * scrolls, never the page, and it jumps rather than glides when motion is reduced.
	 */
	$effect(() => {
		const notes = follow.filter((midi) => midi >= from && midi <= to);
		if (!root || notes.length === 0 || root.scrollWidth <= root.clientWidth) return;
		const ends = [Math.min(...notes), Math.max(...notes)].map((midi) =>
			root!.querySelector<HTMLElement>(`[data-midi="${midi}"]`)
		);
		if (!ends[0] || !ends[1]) return;
		const middle = (ends[0].offsetLeft + ends[1].offsetLeft + ends[1].offsetWidth) / 2;
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		root.scrollTo({ left: middle - root.clientWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
	});

	const press = (midi: number) => {
		if (held.includes(midi)) return;
		held = [...held, midi];
		onpress?.(midi);
	};
	const release = (midi: number) => {
		if (!held.includes(midi)) return;
		held = held.filter((note) => note !== midi);
		onrelease?.(midi);
	};

	const focusKey = (midi: number) => {
		cursor = Math.min(to, Math.max(from, midi));
		root?.querySelector<HTMLElement>(`[data-midi="${cursor}"]`)?.focus();
	};

	const onkeydown = (event: KeyboardEvent, midi: number) => {
		if (event.key === 'ArrowRight' || event.key === 'ArrowUp') focusKey(midi + 1);
		else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') focusKey(midi - 1);
		else if (event.key === 'Home') focusKey(from);
		else if (event.key === 'End') focusKey(to);
		else if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) press(midi);
		else return;
		event.preventDefault();
	};
	const onkeyup = (event: KeyboardEvent, midi: number) => {
		if (event.key === 'Enter' || event.key === ' ') release(midi);
	};
</script>

{#snippet key(midi: number, black: boolean, position: number)}
	<button
		type="button"
		class={['key', black ? 'black' : 'white', marks[midi]]}
		class:down={isDown(midi)}
		style:--position={black ? position : undefined}
		data-midi={midi}
		aria-label={labels[midi] ? `${keyName(midi)}, ${labels[midi]}` : keyName(midi)}
		aria-pressed={isDown(midi)}
		tabindex={midi === tabStop ? 0 : -1}
		onpointerdown={(event) => {
			// Mouse only: a touch has to be free to scroll the keyboard sideways.
			if (event.pointerType === 'mouse') event.preventDefault();
			cursor = midi;
			press(midi);
		}}
		onpointerup={() => release(midi)}
		onpointerleave={() => release(midi)}
		onpointercancel={() => release(midi)}
		onkeydown={(event) => onkeydown(event, midi)}
		onkeyup={(event) => onkeyup(event, midi)}
		onblur={() => release(midi)}>
		{#if marks[midi] === 'scale'}<span class="dot" aria-hidden="true"></span>{/if}
		{#if labels[midi]}<span class="label" aria-hidden="true">{labels[midi]}</span>{/if}
	</button>
{/snippet}

<div class="piano" role="group" aria-label={label} bind:this={root}>
	<div class="keys" style:--whites={whites.length}>
		{#each whites as midi (midi)}
			{@render key(midi, false, 0)}
		{/each}
		{#each blacks as { midi, position } (midi)}
			{@render key(midi, true, position)}
		{/each}
	</div>
</div>

<style>
	.piano {
		/* Scrolls sideways when the keys do not fit, rather than squeezing them. */
		overflow-x: auto;
		max-width: 100%;
	}

	.keys {
		--white-width: calc(100% / var(--whites));
		position: relative;
		display: flex;
		gap: 0;
		min-width: calc(var(--whites) * var(--fc-key-width, 1.75rem));
		height: var(--fc-key-height, 8.25rem);
		user-select: none;
		-webkit-user-select: none;
	}

	.key {
		--fill: var(--fc-key-white);
		--ink: var(--fc-key-black);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: var(--fc-space-1);
		box-sizing: border-box;
		margin: 0;
		padding: 0 0 var(--fc-space-2);
		border: 1px solid var(--fc-key-edge);
		border-top: 0;
		border-radius: 0 0 var(--fc-radius) var(--fc-radius);
		background: var(--fill);
		color: var(--ink);
		font: 500 var(--fc-text-xs) / 1 var(--fc-font-mono);
		cursor: pointer;
		touch-action: pan-x;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			translate 80ms var(--fc-ease);
	}

	.white {
		flex: 1 1 0;
		min-width: 0;
		height: 100%;
	}

	.black {
		--fill: var(--fc-key-black);
		--ink: var(--fc-key-white);
		position: absolute;
		top: 0;
		left: calc(var(--position) * var(--white-width));
		width: calc(var(--white-width) * 0.6);
		height: 62%;
		transform: translateX(-50%);
		border-color: var(--fc-line);
		padding-bottom: var(--fc-space-1);
	}

	/* Marks. Each differs from the others in lightness as well as hue, and `wrong` is hatched too. */
	.next {
		--fill: var(--fc-accent);
		--ink: var(--fc-bg);
	}

	.chord {
		--fill: color-mix(in srgb, var(--fc-accent) 45%, var(--fc-key-white));
		--ink: var(--fc-key-black);
	}

	.black.chord {
		--fill: color-mix(in srgb, var(--fc-accent) 60%, var(--fc-key-black));
		--ink: var(--fc-key-white);
	}

	.rightHand {
		--fill: var(--fc-accent);
		--ink: var(--fc-bg);
	}

	.leftHand {
		--fill: var(--fc-purple);
		--ink: var(--fc-bg);
	}

	.right {
		--fill: var(--fc-green);
		--ink: var(--fc-bg);
	}

	.wrong {
		--fill: var(--fc-red);
		--ink: var(--fc-bg);
		background-image: repeating-linear-gradient(135deg, transparent 0 5px, rgb(22 22 22 / 0.28) 5px 7px);
	}

	/* A held key sinks a little, like a real one. */
	.down {
		--fill: var(--fc-cyan);
		--ink: var(--fc-bg);
		translate: 0 2px;
	}

	.dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: #be95ff;
	}

	.white .dot {
		background: #8a3ffc;
	}

	.label {
		pointer-events: none;
	}

	/* A root is a square and any other pointed-out note a circle, so the two differ in shape as well as fill. */
	.root .label,
	.tone .label {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-width: 1.375rem;
		height: 1.375rem;
		padding: 0 0.25rem;
		border-radius: 50%;
		background: var(--fc-key-black);
		color: var(--fc-key-white);
		font: 600 var(--fc-text-xs) / 1 var(--fc-font-ui);
	}

	.black.tone .label {
		background: var(--fc-key-white);
		color: var(--fc-key-black);
	}

	.leftHand .label,
	.rightHand .label {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		width: 1.375rem;
		height: 1.375rem;
		font: 600 var(--fc-text-xs) / 1 var(--fc-font-ui);
	}

	.rightHand .label {
		border-radius: 50%;
		background: var(--fc-bg);
		color: var(--fc-fg);
	}

	.leftHand .label {
		border-radius: 3px;
		background: var(--fc-bg);
		color: var(--fc-purple);
	}

	.black.leftHand .label,
	.black.rightHand .label {
		width: 1rem;
		height: 1rem;
	}

	.root .label {
		border-radius: 3px;
		background: #8a3ffc;
		color: #fff;
	}

	.black .label {
		min-width: 1rem;
		height: 1rem;
		padding: 0 0.125rem;
	}

	.key:focus-visible {
		outline: 2px solid var(--fc-accent);
		outline-offset: -3px;
		z-index: 1;
	}

	.black:focus-visible {
		outline-offset: 1px;
	}

	@media (prefers-reduced-motion: reduce) {
		.key {
			transition: none;
		}

		.down {
			translate: none;
		}
	}
</style>
