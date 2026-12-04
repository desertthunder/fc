import { emptyPractice, type PracticeData, toDay } from './progress';
import { loadPractice, savePractice } from './progress-store';

/**
 * The person's practice data, shared by every page.
 *
 * Pages are prerendered with no data, so nothing is read until `load` runs in the browser. Until then `ready` is
 * false and pages should hold back anything that depends on saved data, so it does not flash empty first.
 */
class Practice {
	data = $state<PracticeData>(emptyPractice());
	/** True once saved data has been read. */
	ready = $state(false);
	/** Today's date on this device. Set on load, so prerendered pages do not bake in the build day. */
	today = $state('1970-01-01');
	/** False if the browser refused the last save, for example in a private window with storage blocked. */
	saved = $state(true);

	load() {
		this.data = loadPractice();
		this.today = toDay(new Date());
		this.ready = true;
	}

	/** Change the data with one of the pure functions from `progress.ts`, and save the result. */
	update(change: (data: PracticeData) => PracticeData) {
		this.data = change(this.data);
		this.saved = savePractice(this.data);
	}

	/** Replace everything, as when importing a file. */
	replace(data: PracticeData) {
		this.data = data;
		this.saved = savePractice(data);
	}
}

export const practice = new Practice();
