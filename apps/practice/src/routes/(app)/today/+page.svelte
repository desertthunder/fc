<script lang="ts">
	import { Button } from '@fc/ui';
	import { resolve } from '$app/paths';
	import LessonCard from '#lib/components/LessonCard.svelte';
	import LinkButton from '#lib/components/LinkButton.svelte';
	import { aboutMinutes, countDrills, drillMeta, formatScore } from '#lib/describe.js';
	import { COURSE, drillIds, findDrill, findLesson, type LessonDrill } from '#lib/lessons/index.js';
	import { practice } from '#lib/practice.svelte.js';
	import { exportFileName, exportPractice, importPractice } from '#lib/progress-store.js';
	import { dueDrills, lastTake, lessonProgress, type PracticeData, weekActivity } from '#lib/progress.js';

	const due = $derived(
		dueDrills(practice.data, practice.today)
			.map((id) => findDrill(id))
			.filter((drill): drill is LessonDrill => drill !== undefined)
	);
	const scheduled = $derived(Object.keys(practice.data.schedule).length);
	const week = $derived(weekActivity(practice.data, practice.today));
	const daysPracticed = $derived(week.filter((day) => day.practiced).length);
	const dateLine = $derived(
		new Date(`${practice.today}T12:00:00`).toLocaleDateString(undefined, {
			weekday: 'long',
			day: 'numeric',
			month: 'long'
		})
	);

	const status = (drill: LessonDrill) => {
		const take = lastTake(practice.data, drill.id);
		if (!take) return { tag: 'New', last: 'Not played' };
		return { tag: 'Due', last: take.score === null ? 'Played' : `Last ${formatScore(take.score)}` };
	};

	const saveFile = () => {
		const url = URL.createObjectURL(new Blob([exportPractice(practice.data)], { type: 'application/json' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = exportFileName(practice.today);
		link.click();
		URL.revokeObjectURL(url);
	};

	let picker = $state<HTMLInputElement>();
	/** A file that has been read and is waiting for the person to confirm it should replace what is saved. */
	let incoming = $state<PracticeData | null>(null);
	let importError = $state('');

	const readFile = async () => {
		const file = picker?.files?.[0];
		if (!file) return;
		importError = '';
		try {
			incoming = importPractice(await file.text());
		} catch (error) {
			incoming = null;
			importError = error instanceof Error ? error.message : 'This file could not be read.';
		}
		if (picker) picker.value = '';
	};
	const confirmImport = () => {
		if (incoming) practice.replace(incoming);
		incoming = null;
	};
</script>

<svelte:head>
	<title>Today: practice</title>
	<meta name="description" content="The drills due today, your week, and the lessons." />
</svelte:head>

<main>
	<section class="top">
		<div class="due">
			<div>
				<h1>Today</h1>
				{#if practice.ready}
					<p class="lead">
						{#if due.length}
							{dateLine}. {countDrills(due.length)}, {aboutMinutes(due)}.
						{:else if scheduled}
							{dateLine}. Nothing is due. Come back tomorrow, or play any lesson below.
						{:else}
							{dateLine}. Nothing is scheduled yet.
						{/if}
					</p>
				{/if}
			</div>

			{#if practice.ready && due.length}
				<ul class="drills">
					{#each due as drill, i (drill.id)}
						{@const lesson = findLesson(drill.id.split('/')[0])}
						{@const state = status(drill)}
						<li class:next={i === 0}>
							<span class="tag" class:new={state.tag === 'New'}>{state.tag}</span>
							<div class="what">
								<span class="title">{drill.title}</span>
								{#if lesson}
									<span class="from">
										From <a href={resolve('/(app)/lessons/[id]', { id: lesson.id })}>{lesson.title}</a>
									</span>
								{/if}
							</div>
							<span class="meta">{drillMeta(drill)}</span>
							<span class="meta last">{state.last}</span>
							<LinkButton href={resolve(`/(app)/play?drill=${drill.id}`)} variant={i === 0 ? 'primary' : 'default'}>
								Start
							</LinkButton>
						</li>
					{/each}
				</ul>
				<p class="hint">A drill comes back sooner after a rough take and later after a clean one.</p>
			{:else if practice.ready && !scheduled}
				<div class="empty">
					<p>Start with the first lesson. Adding it puts its drills here, spread over the week.</p>
					<LinkButton href={resolve('/(app)/lessons/[id]', { id: COURSE.lessons[0].id })} variant="primary">
						Open {COURSE.lessons[0].title}
					</LinkButton>
				</div>
			{/if}
		</div>

		<aside>
			<h2>This week</h2>
			<ol class="week" aria-label="Days practiced this week">
				{#each week as day, i (day.day)}
					<li
						class:done={practice.ready && day.practiced}
						class:today={practice.ready && day.day === practice.today}
						aria-label="{new Date(`${day.day}T12:00:00`).toLocaleDateString(undefined, {
							weekday: 'long'
						})}{day.practiced ? ', practiced' : ''}">
						<span class="box"></span>
						<span class="letter" aria-hidden="true">{'MTWTFSS'[i]}</span>
					</li>
				{/each}
			</ol>
			{#if practice.ready}
				<p>{daysPracticed === 1 ? '1 day' : `${daysPracticed} days`} practiced this week.</p>
			{/if}
			<div class="file">
				<p>Your schedule and scores are saved in this browser only.</p>
				<div class="buttons">
					<Button onclick={saveFile} disabled={!practice.ready}>Export</Button>
					<Button onclick={() => picker?.click()} disabled={!practice.ready}>Import</Button>
					<input bind:this={picker} type="file" accept="application/json,.json" hidden onchange={readFile} />
				</div>
				{#if incoming}
					<div class="confirm" role="alertdialog" aria-label="Replace saved progress">
						<p>
							This file has {incoming.takes.length === 1 ? '1 take' : `${incoming.takes.length} takes`}. Replace what is
							saved here with it?
						</p>
						<div class="buttons">
							<Button variant="primary" onclick={confirmImport}>Replace</Button>
							<Button onclick={() => (incoming = null)}>Cancel</Button>
						</div>
					</div>
				{/if}
				{#if importError}<p class="error" role="alert">{importError}</p>{/if}
			</div>
		</aside>
	</section>

	<section class="lessons">
		<div class="heading">
			<h2>Lessons</h2>
			<span>Add one and its drills join your schedule.</span>
		</div>
		<div class="cards">
			{#each COURSE.lessons as lesson, i (lesson.id)}
				<LessonCard
					{lesson}
					week={i + 1}
					played={practice.ready ? lessonProgress(practice.data, drillIds(lesson)).played : undefined} />
			{/each}
		</div>
	</section>
</main>

<style>
	main {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-12);
		max-width: 67.5rem;
		margin: 0 auto;
		padding: 2.5rem var(--fc-space-8) var(--fc-space-16);
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--fc-space-8) 2.5rem;
	}

	.due {
		flex: 999 1 35rem;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
	}

	h1 {
		margin: 0;
		font: 500 2.75rem / 1.1 var(--fc-font-title);
	}

	h2 {
		margin: 0;
	}

	.lead {
		margin: var(--fc-space-2) 0 0;
		color: var(--fc-muted);
	}

	.drills {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.drills li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--fc-space-2) 1.25rem;
		padding: 0.875rem var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	.drills li.next {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
	}

	.tag {
		display: inline-flex;
		justify-content: center;
		width: 2.75rem;
		border: 1px solid var(--fc-cyan);
		border-radius: var(--fc-radius);
		color: var(--fc-cyan);
		font: var(--fc-text-xs) / 1.25rem var(--fc-font-mono);
	}

	.tag.new {
		border-color: var(--fc-purple);
		color: var(--fc-purple);
	}

	.what {
		flex: 1 1 11rem;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.title {
		font-size: 1.0625rem;
		font-weight: 500;
	}

	.from {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	a {
		color: var(--fc-accent);
	}

	.meta {
		flex: 0 1 9.5rem;
		font: var(--fc-text-sm) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.last {
		flex-basis: 5.5rem;
	}

	.hint,
	aside p,
	.empty p {
		margin: 0;
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.empty {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--fc-space-3);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	aside {
		flex: 1 1 16rem;
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
		padding: var(--fc-space-4);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius-lg);
	}

	aside h2 {
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.week {
		display: flex;
		gap: var(--fc-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.week li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--fc-space-1);
	}

	.box {
		width: var(--fc-control);
		height: var(--fc-control);
		border: 1px solid var(--fc-line);
		border-radius: var(--fc-radius);
	}

	.today .box {
		border-color: var(--fc-accent);
		background: var(--fc-raised);
	}

	.done .box {
		border-color: var(--fc-cyan);
		background: var(--fc-cyan);
	}

	.letter {
		font: var(--fc-text-xs) var(--fc-font-mono);
		color: var(--fc-muted);
	}

	.file {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-3);
		padding-top: var(--fc-space-4);
		border-top: 1px solid var(--fc-line);
	}

	.buttons {
		display: flex;
		gap: var(--fc-space-2);
	}

	.confirm {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-2);
		padding: var(--fc-space-3);
		border: 1px solid var(--fc-accent);
		border-radius: var(--fc-radius);
		background: var(--fc-raised);
	}

	aside .confirm p {
		color: var(--fc-fg);
	}

	aside .error {
		color: var(--fc-pink);
	}

	.lessons {
		display: flex;
		flex-direction: column;
		gap: var(--fc-space-4);
	}

	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--fc-space-2) var(--fc-space-4);
	}

	.heading h2 {
		font: 500 1.75rem / 1.1 var(--fc-font-title);
	}

	.heading span {
		font-size: var(--fc-text-sm);
		color: var(--fc-muted);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18.75rem, 1fr));
		gap: var(--fc-space-3);
	}

	@media (max-width: 40rem) {
		main {
			padding-inline: var(--fc-space-4);
		}
	}
</style>
