import { describe, expect, it } from 'vitest';
import { EXAMPLE_ID } from './saved-songs';
import { SongLibrary } from './song-library.svelte';
import { FakeStore } from './testing/fake-store';
import { oneNoteFile } from './testing/midi-bytes';

/** What a tab holds after it opens the page. */
const openTab = (store: FakeStore): SongLibrary => {
	const library = new SongLibrary(() => store);
	library.load();
	return library;
};
const namesOf = (library: SongLibrary): string[] =>
	library.songs.filter(({ id }) => id !== EXAMPLE_ID).map(({ name }) => name);
const doneOf = (library: SongLibrary): string[] => [...library.open.done];

describe('saving as things change', () => {
	it('opens the same song with its settings, step and done marks after a reload', () => {
		const store = new FakeStore();
		const before = openTab(store);
		before.add(oneNoteFile(60), 'one.mid');
		before.open.changeSettings({ transpose: 2 });
		before.open.finishStep();
		before.open.goTo(3);

		const after = openTab(store);
		expect(after.open.name).toBe('one.mid');
		expect(after.open.settings).toEqual(before.open.settings);
		expect(after.open.index).toBe(3);
		expect(doneOf(after)).toEqual(doneOf(before));
	});

	it('keeps the place in each song, the example too, when another one opens', () => {
		const library = openTab(new FakeStore());
		library.open.finishStep();
		library.add(oneNoteFile(60), 'one.mid');
		expect(library.open.done.size).toBe(0);
		library.openSong(EXAMPLE_ID);
		expect(library.open.done.size).toBe(1);
		expect(library.open.index).toBe(1);
	});

	it('refuses a file that is not MIDI and keeps the open song', () => {
		const library = openTab(new FakeStore());
		expect(library.add(new Uint8Array(20), 'notes.mid')?.title).toBe('This file could not be read.');
		expect(library.openId).toBe(EXAMPLE_ID);
		expect(namesOf(library)).toEqual([]);
	});

	it('opens the example when the file of the open song is damaged', () => {
		const store = new FakeStore();
		openTab(store).add(oneNoteFile(60), 'one.mid');
		store.text = (store.text ?? '').replace(/"file":"[^"]*"/, '"file":"%"');
		const library = openTab(store);
		expect(library.openId).toBe(EXAMPLE_ID);
		expect(library.openSong(library.songs[1]?.id ?? '')?.title).toBe('This song could not be opened.');
	});
});

describe('two tabs', () => {
	it('keeps the songs that each tab adds', () => {
		const store = new FakeStore();
		const [one, two] = [openTab(store), openTab(store)];
		one.add(oneNoteFile(60), 'one.mid');
		two.add(oneNoteFile(62), 'two.mid');
		one.open.finishStep();
		expect(namesOf(openTab(store))).toEqual(['one.mid', 'two.mid']);

		one.refresh();
		expect(namesOf(one).toSorted()).toEqual(['one.mid', 'two.mid']);
		expect(one.open.name).toBe('one.mid');
	});

	it('shows the marks made in the other tab when the song opens here', () => {
		const store = new FakeStore();
		const one = openTab(store);
		one.add(oneNoteFile(60), 'one.mid');
		const two = openTab(store);
		one.openSong(EXAMPLE_ID);
		two.open.finishStep();
		one.refresh();
		one.openSong(two.openId);
		expect(one.open.done.size).toBe(1);
	});
});

describe('a full browser', () => {
	it('keeps the song open, and saves it once a song is removed', () => {
		const store = new FakeStore();
		const library = openTab(store);
		library.add(oneNoteFile(60), 'one.mid');
		const first = library.openId;
		store.room = (store.text?.length ?? 0) + 100;
		library.add(oneNoteFile(62), 'two.mid');
		library.open.finishStep();
		const second = library.openId;
		expect(library.failureOf(second)).toBe('full');
		expect(library.open.done.size).toBe(1);
		expect(namesOf(openTab(store))).toEqual(['one.mid']);

		library.remove(first);
		expect(library.failureOf(second)).toBeUndefined();
		const after = openTab(store);
		expect(after.open.name).toBe('two.mid');
		expect(after.open.done.size).toBe(1);
	});
});

describe('remove', () => {
	it('opens the example when the open song goes', () => {
		const store = new FakeStore();
		const library = openTab(store);
		library.add(oneNoteFile(60), 'one.mid');
		library.remove(library.openId);
		expect(library.openId).toBe(EXAMPLE_ID);
		expect(namesOf(library)).toEqual([]);
		expect(namesOf(openTab(store))).toEqual([]);
	});
});

describe('export and import', () => {
	const exported = () => {
		const library = openTab(new FakeStore());
		library.open.finishStep();
		library.add(oneNoteFile(60), 'one.mid');
		library.open.changeSettings({ transpose: 2 });
		library.open.finishStep();
		return library;
	};

	it('gives another browser the same songs and marks, the example too', () => {
		const from = exported();
		const store = new FakeStore();
		const to = openTab(store);
		expect(to.importText(from.exportText())).toEqual({ added: 1, unreadable: 0, example: true });
		expect(to.open.done.size).toBe(1);
		expect(to.songs).toEqual(from.songs);
		expect(openTab(store).songs).toEqual(from.songs);
	});

	it('adds nothing the second time', () => {
		const library = exported();
		const text = library.exportText();
		expect(library.importText(text)).toEqual({ added: 0, unreadable: 0, example: false });
		expect(namesOf(library)).toEqual(['one.mid']);
	});

	it('adds a song beside the one here when its marks differ, and keeps the place in a started example', () => {
		const library = exported();
		const text = library.exportText();
		library.open.finishStep();
		const { songs } = library;
		expect(library.importText(text)).toEqual({ added: 1, unreadable: 0, example: false });
		expect(library.songs.slice(0, -1)).toEqual(songs);
		expect(new Set(library.songs.map(({ id }) => id)).size).toBe(library.songs.length);
	});

	it('changes nothing when the text is not an export', () => {
		const store = new FakeStore();
		const library = openTab(store);
		library.add(oneNoteFile(60), 'one.mid');
		const { songs } = library;
		const { text } = store;
		expect(() => library.importText('{"version":1}')).toThrow('It is not a file exported from this page.');
		expect(library.songs).toBe(songs);
		expect(store.text).toBe(text);
	});

	it('leaves out a song whose MIDI file cannot be read', () => {
		const text = exported()
			.exportText()
			.replace(/"file": "[^"]*"/, '"file": "%"');
		const library = openTab(new FakeStore());
		expect(library.importText(text)).toMatchObject({ added: 0, unreadable: 1 });
		expect(namesOf(library)).toEqual([]);
	});
});
