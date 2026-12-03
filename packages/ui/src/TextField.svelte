<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	type Props = Omit<HTMLInputAttributes, 'value' | 'children'> & {
		label: string;
		value?: string | number;
		/** A unit shown inside the field after the value, such as `bpm`. */
		suffix?: string;
		/** Set the value in mono type. Use it for numbers and code. */
		mono?: boolean;
		/** What is wrong with the value. Showing it also marks the field invalid. */
		error?: string;
	};

	let { label, value = $bindable(''), suffix, mono = false, error, ...rest }: Props = $props();

	const id = $props.id();
</script>

<div class="fld" class:mono class:bad={!!error}>
	<label for={id}>{label}</label>
	<div class="box">
		<input
			{id}
			bind:value
			aria-invalid={error ? true : undefined}
			aria-describedby={error ? `${id}-error` : undefined}
			{...rest} />
		{#if suffix}<span class="suffix">{suffix}</span>{/if}
	</div>
	{#if error}<p class="msg" id="{id}-error">{error}</p>{/if}
</div>

<style>
	.fld {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.375rem;
	}

	label {
		font-size: var(--fc-text-xs);
		color: var(--fc-muted);
	}

	.box {
		display: flex;
		align-items: center;
		gap: var(--fc-space-2);
		height: var(--fc-control);
		padding: 0 var(--fc-space-2);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
		transition: border-color var(--fc-fast) var(--fc-ease);
	}

	.box:hover {
		border-color: var(--fc-edge);
	}

	.box:focus-within {
		border-color: var(--fc-accent);
	}

	input {
		flex: 1;
		min-width: 0;
		height: 100%;
		padding: 0;
		border: 0;
		outline: 0;
		background: transparent;
		color: var(--fc-fg);
		font: var(--fc-text-sm) var(--fc-font-ui);
	}

	/* Arrow keys still step a number; the spin buttons are hidden to keep the field compact. */
	input[type='number'] {
		appearance: textfield;
	}

	input[type='number']::-webkit-inner-spin-button,
	input[type='number']::-webkit-outer-spin-button {
		appearance: none;
		margin: 0;
	}

	input::placeholder {
		color: var(--fc-edge);
	}

	.mono input {
		font-family: var(--fc-font-mono);
	}

	.suffix {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-edge);
	}

	.bad .box {
		border-color: var(--fc-red);
	}

	.msg {
		margin: 0;
		font-size: var(--fc-text-xs);
		color: var(--fc-red);
	}

	.fld:has(input:disabled) {
		opacity: 0.4;
	}

	@media (prefers-reduced-motion: reduce) {
		.box {
			transition: none;
		}
	}
</style>
