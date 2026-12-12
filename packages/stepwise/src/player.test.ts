import { eventsAt, type Player, type Song, type StepEvent } from '@fc/stepwise';
import { testPlayer } from '@fc/stepwise/testing';

/** The smallest player that keeps the contract: it sounds a step whenever the clock moves one. */
const manualPlayer = () => {
	const log: { step: number; event: StepEvent }[] = [];
	const listeners = new Set<(step: number) => void>();
	let song: Song | undefined;
	let step = 0;
	const player: Player = {
		get playing() {
			return song !== undefined;
		},
		play(next) {
			song = next;
			step = 0;
			return Promise.resolve();
		},
		update(next) {
			if (song) song = next;
		},
		stop() {
			song = undefined;
		},
		preview() {},
		onStep(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		}
	};
	const advance = (steps: number) => {
		for (let k = 0; k < steps && song; k++, step++) {
			for (const event of eventsAt(song, step)) log.push({ step, event });
			for (const listener of listeners) listener(step);
		}
	};
	return { player, advance, sounded: () => log };
};

testPlayer('a manual player', manualPlayer);
