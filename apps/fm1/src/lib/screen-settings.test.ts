import { expect, it } from 'vitest';
import { FIRST_SETTINGS, loadScreenSettings, saveScreenSettings, type ScreenSettings } from './screen-settings';

const load = (saved: string | null) => loadScreenSettings({ getItem: () => saved });

it('gives back what was saved', () => {
	const settings: ScreenSettings = { size: '3', pictureSize: 'shown', isSharp: false, isKeptAwake: false };
	let saved = '';
	saveScreenSettings({ setItem: (_, value) => void (saved = value) }, settings);
	expect(load(saved)).toEqual(settings);
});

it.each([null, 'null', '{', '[]', '{"size":"9","pictureSize":1,"isSharp":"no"}'])('starts afresh from %s', (saved) => {
	expect(load(saved)).toEqual(FIRST_SETTINGS);
});
