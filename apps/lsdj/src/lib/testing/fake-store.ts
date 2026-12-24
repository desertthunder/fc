import { STORAGE_KEY, type TextStore } from '../saved-songs';

/** Browser storage in memory. It holds at most `room` letters, and refuses more the way a browser does. */
export class FakeStore implements TextStore {
	text: string | null = null;
	room = Number.POSITIVE_INFINITY;

	getItem(key: string): string | null {
		return key === STORAGE_KEY ? this.text : null;
	}

	setItem(_key: string, text: string) {
		if (text.length > this.room) throw new DOMException('No room', 'QuotaExceededError');
		this.text = text;
	}
}
