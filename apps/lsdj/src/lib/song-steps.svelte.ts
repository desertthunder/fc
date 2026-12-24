import { SvelteSet } from 'svelte/reactivity';
import { fitSong } from './fit-song';
import { listSteps, type Step } from './list-steps';
import type { LsdjSong } from './lsdj-song';
import type { Song } from './song';

/** A song with its steps, the step that is open and the steps that are done. */
export class SongSteps {
	readonly name: string;
	readonly fitted: LsdjSong;
	readonly steps: readonly Step[];
	/** The ids of the finished steps. */
	readonly done = new SvelteSet<string>();
	#index = $state(0);

	constructor(song: Song) {
		this.name = song.name;
		this.fitted = fitSong(song);
		this.steps = listSteps(this.fitted);
	}

	get index(): number {
		return this.#index;
	}

	get step(): Step {
		const step = this.steps[this.#index];
		if (!step) throw new Error(`There is no step ${this.#index}`);
		return step;
	}

	get isFirst(): boolean {
		return this.#index === 0;
	}

	get isLast(): boolean {
		return this.#index === this.steps.length - 1;
	}

	/** Opens the step at `index`, or the nearest one there is. */
	goTo(index: number) {
		this.#index = Math.min(Math.max(index, 0), this.steps.length - 1);
	}

	/** Marks the open step as done and opens the next one. */
	finishStep() {
		this.done.add(this.step.id);
		this.goTo(this.#index + 1);
	}
}
