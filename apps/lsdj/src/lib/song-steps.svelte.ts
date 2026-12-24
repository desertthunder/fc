import { SvelteSet } from 'svelte/reactivity';
import { DEFAULT_FIT_SETTINGS, type FitSettings, fitSong } from './fit-song';
import { listSteps, type Step } from './list-steps';
import type { LsdjSong } from './lsdj-song';
import type { Song } from './song';

/** Whether both songs are entered in LSDj with the same presses. */
const isEnteredTheSame = (one: LsdjSong, two: LsdjSong): boolean => {
	const [first, second] = [one, two].map(({ tempo, ticksPerRow, phrases, chains, songRows, instruments }) =>
		JSON.stringify([tempo, ticksPerRow, phrases, chains, songRows, instruments])
	);
	return first === second;
};

/** A song with its settings and steps, the step that is open and the steps that are done. */
export class SongSteps {
	readonly song: Song;
	/** The ids of the finished steps. */
	readonly done = new SvelteSet<string>();
	#settings = $state.raw(DEFAULT_FIT_SETTINGS);
	#fitted = $state.raw() as LsdjSong;
	#steps = $state.raw<readonly Step[]>([]);
	#index = $state(0);

	constructor(song: Song) {
		this.song = song;
		this.#fitted = fitSong(song, this.#settings);
		this.#steps = listSteps(this.#fitted);
	}

	get name(): string {
		return this.song.name;
	}

	get settings(): FitSettings {
		return this.#settings;
	}

	get fitted(): LsdjSong {
		return this.#fitted;
	}

	get steps(): readonly Step[] {
		return this.#steps;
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

	/**
	 * Fits the song again with some settings changed. When that changes what to enter, the numbers of the old steps no
	 * longer hold, so the done marks are cleared and the first step opens.
	 */
	changeSettings(change: Partial<FitSettings>) {
		this.#settings = { ...this.#settings, ...change };
		const before = this.#fitted;
		this.#fitted = fitSong(this.song, this.#settings);
		if (isEnteredTheSame(before, this.#fitted)) return;
		this.#steps = listSteps(this.#fitted);
		this.done.clear();
		this.#index = 0;
	}

	/** Opens the step at `index`, or the nearest one there is. */
	goTo(index: number) {
		this.#index = Math.min(Math.max(index, 0), this.steps.length - 1);
	}

	/** Opens the step with this id, if there is one. */
	goToStep(id: string) {
		const index = this.steps.findIndex((step) => step.id === id);
		if (index !== -1) this.goTo(index);
	}

	/** Marks the open step as done and opens the next one. */
	finishStep() {
		this.done.add(this.step.id);
		this.goTo(this.#index + 1);
	}
}
