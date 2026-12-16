<!--
	@component
	One choice from many, as a row of chips that wraps, optionally under group headings. It is one radio group: Tab
	reaches the chosen chip, and the arrow keys, Home and End pick another.
-->
<script lang="ts" generics="Value extends string | number">
	type Option = { value: Value; label: string };

	type Props = {
		/** Names the group, shown before it and said by screen readers. */
		label: string;
		/** The options, in groups when each group has a heading. */
		groups: readonly { heading?: string; options: readonly Option[] }[];
		value: Value;
		onpick: (value: Value) => void;
	};

	let { label, groups, value, onpick }: Props = $props();
	const id = $props.id();

	const options = $derived(groups.flatMap((group) => group.options));

	let root = $state<HTMLElement>();

	const keydown = (event: KeyboardEvent, index: number) => {
		const last = options.length - 1;
		const next =
			event.key === 'ArrowRight' || event.key === 'ArrowDown'
				? index === last
					? 0
					: index + 1
				: event.key === 'ArrowLeft' || event.key === 'ArrowUp'
					? index === 0
						? last
						: index - 1
					: event.key === 'Home'
						? 0
						: event.key === 'End'
							? last
							: null;
		if (next === null) return;
		event.preventDefault();
		onpick(options[next].value);
		root?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
	};

	const indexOf = (option: Option) => options.indexOf(option);
</script>

<div class="field">
	<span class="label" id="{id}-label">{label}</span>
	<div class="groups" role="radiogroup" aria-labelledby="{id}-label" bind:this={root}>
		{#each groups as group, g (g)}
			<div
				class="group"
				role={group.heading ? 'group' : undefined}
				aria-labelledby={group.heading ? `${id}-${g}` : undefined}>
				{#if group.heading}<span class="heading" id="{id}-{g}">{group.heading}</span>{/if}
				<div class="chips">
					{#each group.options as option (option.value)}
						<button
							type="button"
							role="radio"
							class="chip"
							aria-checked={option.value === value}
							tabindex={option.value === value ? 0 : -1}
							onclick={() => onpick(option.value)}
							onkeydown={(event) => keydown(event, indexOf(option))}>
							{option.label}
						</button>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.field {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.label {
		width: 5.5rem;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.groups {
		display: flex;
		flex: 1 1 18rem;
		flex-direction: column;
		gap: var(--fc-space-3);
	}

	.group {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-1);
	}

	.heading {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--fc-space-1);
	}

	.chip {
		min-width: 2.25rem;
		min-height: 2.25rem;
		padding: 0 0.625rem;
		border: 1px solid var(--fc-edge);
		border-radius: var(--fc-radius);
		background: transparent;
		color: var(--fc-fg);
		font: inherit;
		font-size: var(--fc-text-sm);
		cursor: pointer;
		transition:
			background-color var(--fc-fast) var(--fc-ease),
			border-color var(--fc-fast) var(--fc-ease);
	}

	.chip:hover {
		border-color: var(--fc-accent);
	}

	.chip[aria-checked='true'] {
		border-color: var(--fc-accent);
		background: var(--fc-accent);
		color: var(--fc-bg);
		font-weight: 600;
	}

	@media (prefers-reduced-motion: reduce) {
		.chip {
			transition: none;
		}
	}

	@media (max-width: 40rem) {
		.label {
			width: 100%;
		}
	}
</style>
