<script lang="ts">
	import { resolve } from '$app/paths';
	import { type ConceptLink, linkTarget } from '#lib/concepts/index.js';
	import { textParts } from '#lib/lesson-text.js';
	import { type LookupLink, lookupLink, type LookupPage } from '#lib/lookup-concepts.js';

	type Props = {
		/** A paragraph's text, whose `[[id]]`, lookup and web links are drawn as links. */
		text: string;
		/** Put before every link to this site, as on paper, where a link has to name the whole address. */
		origin?: string;
	};

	let { text, origin = '' }: Props = $props();

	const LOOKUP_PATHS: Readonly<Record<LookupPage, string>> = {
		chords: resolve('/(app)/reference/chords'),
		progressions: resolve('/(app)/reference/progressions'),
		scales: resolve('/(app)/reference/scales')
	};
	const lookupHref = (link: LookupLink) => `${origin}${LOOKUP_PATHS[link.page]}${link.search}`;
	const linkHref = (link: ConceptLink) =>
		`${origin}${resolve('/(app)/concepts/[id]', { id: link.concept.id })}${link.on ? `?on=${link.on}` : ''}${link.heading ? `#${link.heading}` : ''}`;
</script>

{#each textParts(text) as part, p (p)}{#if 'href' in part}<a href={part.href} rel="external">
			{part.label}
		</a>{:else if 'lookup' in part}{@const lookup = lookupLink(
			part.lookup,
			part.query
		)}<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in lookupHref -->
		<a href={lookupHref(lookup)}>{lookup.label}</a>{:else if 'lesson' in part}{@const link = linkTarget(
			part.lesson,
			part.heading
		)}{#if link}<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved in linkHref -->
			<a href={linkHref(link)}>
				{link.concept.title}
			</a>{/if}{:else}{part.text}{/if}{/each}
