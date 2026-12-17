<script lang="ts">
	import { Button, RingMark } from '@fc/ui';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { cubicIn, expoOut } from 'svelte/easing';
	import type { TransitionConfig } from 'svelte/transition';
	import {
		type Card,
		cardBySlug,
		cardLabel,
		type DeckState,
		drawCard,
		isLong,
		loadDeck,
		saveDeck
	} from '#lib/oblique/deck.js';

	type Transition = (node: Element) => TransitionConfig;

	/** Where to buy the current (fifth) edition of the deck: Brian Eno's own shop. */
	const BUY_THE_DECK = 'https://enoshop.co.uk/products/oblique-strategies';

	/**
	 * A card on the table. Each draw after the first puts down a new one, so the old one can slide away while the new
	 * one deals in. `card` is undefined for the face-down card the page opens with.
	 */
	type Dealt = { id: number; card?: Card; up: boolean };

	let dealt = $state<Dealt[]>([{ id: 0, up: false }]);
	const top = $derived(dealt.at(-1) as Dealt);
	/** False while the page puts down the card its address names, which shows at once with no motion. */
	let moving = false;
	let deck: DeckState | undefined;
	let actions = $state<HTMLElement>();

	const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	const storage = (): Storage | undefined => {
		try {
			return localStorage;
		} catch {
			return undefined;
		}
	};

	const show = (card: Card | undefined) => {
		moving = false;
		dealt = [{ id: top.id + 1, card, up: card !== undefined }];
	};

	afterNavigate(() => {
		const card = cardBySlug(page.url.searchParams.get('card'));
		if (card?.slug !== top.card?.slug) show(card);
		actions?.querySelector('button')?.focus();
	});

	const draw = () => {
		const store = storage();
		const next = drawCard(deck ?? (store && loadDeck(store)));
		deck = next.state;
		if (store) saveDeck(store, deck);

		moving = true;
		const reduced = reducedMotion();
		if (top.card === undefined && !reduced) {
			top.card = next.card;
			top.up = true;
		} else {
			dealt = [{ id: top.id + 1, card: next.card, up: reduced }];
		}
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the path is resolved
		void replaceState(`${resolve('/(app)/oblique')}?card=${next.card.slug}`, page.state);
	};

	/**
	 * The next card comes in from the right, face down, just after the shown one starts to leave. With reduced motion
	 * it fades in, face up.
	 */
	const dealIn: Transition = () => {
		if (!moving) return { duration: 0 };
		if (reducedMotion()) return { duration: 140, css: (t) => `opacity: ${t}` };
		return { delay: 60, duration: 260, easing: expoOut, css: (t, u) => `opacity: ${t}; translate: ${u * 3}rem 0` };
	};

	/** The shown card slides off to the left. With reduced motion it goes at once, under the new card. */
	const slideOut: Transition = () => {
		if (!moving || reducedMotion()) return { duration: 0 };
		return {
			duration: 120,
			easing: cubicIn,
			css: (t, u) => `opacity: ${t}; translate: ${-u * 2}rem 0; rotate: ${-u * 3}deg`
		};
	};

	/** Once a card has dealt in, it turns over. */
	const turnOver = (each: Dealt) => {
		if (moving) each.up = true;
	};
</script>

<svelte:head>
	<title>Oblique Strategies: practice</title>
	<meta name="description" content="Draw a card from Brian Eno and Peter Schmidt's Oblique Strategies." />
</svelte:head>

<main>
	<h1>Oblique Strategies</h1>

	<div class="table">
		<div class="pile" aria-hidden="true"></div>
		<div class="stage" aria-live="polite" aria-atomic="true">
			{#each dealt as each (each.id)}
				<div class="dealt" in:dealIn out:slideOut onintroend={() => turnOver(each)} aria-hidden="true">
					<div class={['card', each.up && 'up']}>
						<div class="back"><span class="mark"><RingMark /></span></div>
						<div class={['face', each.card && isLong(each.card) && 'long']}>
							{#if each.card && each.card.lines.length > 0}
								<div class="words">
									<p>{each.card.lines[0]}</p>
									{#if each.card.lines.length > 1}
										<ul>
											{#each each.card.lines.slice(1) as line, index (index)}<li>{line}</li>{/each}
										</ul>
									{/if}
								</div>
							{/if}
						</div>
					</div>
				</div>
			{/each}
			{#if top.card}<p class="visually-hidden">{cardLabel(top.card)}</p>{/if}
		</div>
	</div>

	<div class="actions" bind:this={actions}>
		<Button variant="primary" onclick={draw}>Draw a card</Button>
		<p>
			Oblique Strategies by Brian Eno and Peter Schmidt, 1975.
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- another site -->
			<a href={BUY_THE_DECK}>Buy the deck</a>
		</p>
	</div>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-8);
		padding: var(--fc-space-12) var(--fc-space-8) var(--fc-space-16);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
		text-align: center;
	}

	.table {
		position: relative;
		width: min(20rem, 100%);
		aspect-ratio: 7 / 9;
		margin-bottom: var(--fc-space-2);
	}

	/* The rest of the deck, two card edges under the one on top. */
	.pile,
	.pile::before {
		position: absolute;
		inset: 0;
		translate: 0 0.5rem;
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
		background: var(--fc-raised);
	}

	.pile::before {
		content: '';
		translate: 0 -0.25rem;
		border-color: var(--fc-edge);
	}

	.stage {
		display: grid;
		position: relative;
		height: 100%;
	}

	/* The perspective sits on the card's parent: it only reaches an element's own children. */
	.dealt {
		grid-area: 1 / 1;
		perspective: 75rem;
	}

	.card {
		position: relative;
		height: 100%;
		transform: rotateY(180deg);
		transform-style: preserve-3d;
		transition: transform var(--fc-base) var(--fc-ease);
	}

	.card.up {
		transform: rotateY(0deg);
	}

	.back,
	.face {
		position: absolute;
		inset: 0;
		box-sizing: border-box;
		border-radius: var(--fc-radius-lg);
		transition: visibility 0s linear calc(var(--fc-base) / 10);
	}

	/*
	 * Each side shows or hides as the turn passes edge-on, which the easing reaches about a tenth of the way through.
	 * `backface-visibility` would do this, but Firefox hid the face of a card turned up with it.
	 */
	.face,
	.card.up .back {
		visibility: hidden;
	}

	.card.up .face {
		visibility: visible;
	}

	.back {
		display: grid;
		place-items: center;
		border: 1px solid var(--fc-edge);
		background: var(--fc-raised);
		transform: rotateY(180deg);
	}

	.mark {
		width: 6rem;
	}

	.face {
		display: grid;
		grid-template-rows: 1fr 1fr;
		padding: var(--fc-space-8) var(--fc-space-6);
		background: var(--fc-fg);
		color: var(--fc-bg);
		font: 500 var(--fc-text-xl) / 1.3 var(--fc-font-ui);
		transform: rotateY(0deg);
	}

	.face.long {
		font-size: var(--fc-text-md);
	}

	.words {
		grid-row: 2;
	}

	.words p,
	.words ul {
		margin: 0;
	}

	.words ul {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
		margin-top: var(--fc-space-2);
		padding: 0;
		list-style: none;
	}

	.words li::before {
		content: '– ';
	}

	.actions {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		width: min(20rem, 100%);
	}

	.actions :global(.btn) {
		height: var(--fc-control-touch);
		font-size: var(--fc-text-md);
	}

	.actions p {
		margin: 0;
		color: var(--fc-muted);
		font-size: var(--fc-text-sm);
		text-align: center;
	}

	.actions a {
		color: var(--fc-accent);
	}

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	@media (max-width: 40rem) {
		main {
			padding: var(--fc-space-8) var(--fc-space-4) var(--fc-space-12);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.back,
		.face {
			transition: none;
		}
	}
</style>
