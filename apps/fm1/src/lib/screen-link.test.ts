import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BIG_SCREEN, FM1_BASE_MIRROR } from './screen-formats';
import { ScreenLink } from './screen-link.svelte';
import { bigScreenRow, mirrorFill, mirrorMessage } from './testing/screen-messages';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const PIXEL = { x: 0, y: 0, width: 1, height: 1 };
const ROW = bigScreenRow(0, 0, [[1, 0xffff]]);

const NAMES = new Map(
	[
		['big', BIG_SCREEN.ask(false)],
		['big whole', BIG_SCREEN.ask(true)],
		['mirror', FM1_BASE_MIRROR.ask(false)],
		['mirror whole', FM1_BASE_MIRROR.ask(true)],
		['mirror stop', FM1_BASE_MIRROR.stop]
	].map(([name, message]) => [String(message), name as string])
);

/** A browser with an FM-1, and what the FM-1 was sent, by name. */
function createBrowser(outputName = 'FM-1') {
	const sent: string[] = [];
	const input = { name: 'FM-1', state: 'connected', onmidimessage: null as null | ((event: object) => void) };
	const output = {
		name: outputName,
		state: 'connected',
		send: (message: Uint8Array) => void sent.push(NAMES.get(String(message)) ?? 'unknown')
	};
	const strangers = { sent: 0 };
	const midi = {
		inputs: new Map([['1', input]]),
		outputs: new Map<string, object>([
			['0', { name: 'Launchkey', state: 'connected', send: () => strangers.sent++ }],
			['1', output]
		]),
		onstatechange: null as null | (() => void)
	};
	let permission = 'prompt';
	const requestMIDIAccess = vi.fn(() => Promise.resolve(midi as unknown as MIDIAccess));
	const navigator = {
		requestMIDIAccess,
		permissions: { query: () => Promise.resolve({ state: permission } as PermissionStatus) }
	};
	return {
		navigator,
		requestMIDIAccess,
		output,
		/** Tells the page that some port changed. */
		change: () => midi.onstatechange?.(),
		strangers,
		allow: () => (permission = 'granted'),
		/** What was sent since the last call. */
		takeSent: () => sent.splice(0),
		answer: (message: number[]) => input.onmidimessage?.({ data: Uint8Array.from(message) }),
		plug: (isIn: boolean) => {
			input.state = output.state = isIn ? 'connected' : 'disconnected';
			midi.onstatechange?.();
		}
	};
}

async function openScreen(browser = createBrowser()) {
	const onDraw = vi.fn();
	const screen = new ScreenLink(onDraw, browser.navigator);
	screen.follow('FM-1');
	await screen.open();
	return { ...browser, screen, onDraw };
}

it('asks for SysEx at once only when it was allowed before', async () => {
	const browser = createBrowser();
	const screen = new ScreenLink(vi.fn(), browser.navigator);
	await screen.openIfAllowed();
	expect([screen.access, browser.requestMIDIAccess.mock.calls]).toEqual(['idle', []]);
	browser.allow();
	await screen.openIfAllowed();
	expect([screen.access, browser.requestMIDIAccess.mock.calls]).toEqual(['allowed', [[{ sysex: true }]]]);
	screen.close();
});

it('says when the browser has no MIDI or refuses it, and can ask again', async () => {
	const { navigator } = createBrowser();
	const none = new ScreenLink(vi.fn(), { permissions: navigator.permissions });
	await none.openIfAllowed();
	expect(none.access).toBe('unsupported');
	navigator.requestMIDIAccess.mockRejectedValueOnce(new Error('no'));
	const refused = new ScreenLink(vi.fn(), navigator);
	await refused.open();
	expect(refused.access).toBe('blocked');
	await refused.open();
	expect(refused.access).toBe('allowed');
});

it('goes on in the format that answers, and sends nothing to other devices', async () => {
	const { screen, onDraw, answer, takeSent, strangers } = await openScreen();
	expect(takeSent()).toEqual(['big whole']);
	answer(ROW);
	expect([screen.hasPicture, onDraw.mock.calls.length]).toEqual([true, 1]);
	vi.advanceTimersByTime(3000);
	expect(takeSent()).toEqual(['big', 'big', 'big']);
	expect(strangers.sent).toBe(0);
	screen.close();
	expect(takeSent()).toEqual([]);
});

it('uses the mirror of fm1-base when that answers, and stops it at the end', async () => {
	const { screen, answer, takeSent } = await openScreen();
	vi.advanceTimersByTime(1000);
	expect(takeSent()).toEqual(['big whole', 'mirror whole']);
	answer(mirrorFill(PIXEL, 9, 0xffff));
	vi.advanceTimersByTime(2000);
	screen.close();
	vi.advanceTimersByTime(5000);
	expect(takeSent()).toEqual(['mirror', 'mirror', 'mirror stop']);
});

it('asks for the whole screen again after a lost or damaged message', async () => {
	const { screen, answer, takeSent } = await openScreen();
	vi.advanceTimersByTime(1000);
	answer(mirrorFill(PIXEL, 0, 0xffff));
	takeSent();
	answer(mirrorFill(PIXEL, 2, 0xffff));
	answer(mirrorFill(PIXEL, 4, 0xffff));
	vi.advanceTimersByTime(2000);
	expect(takeSent()).toEqual(['mirror whole', 'mirror']);
	answer(mirrorFill(PIXEL, 5, 0xffff).with(5, 1));
	vi.advanceTimersByTime(2000);
	expect(takeSent()).toEqual(['mirror whole', 'mirror']);
	screen.close();
});

it('stops asking while nobody sees the page, and then starts with the whole screen', async () => {
	const { screen, onDraw, answer, takeSent } = await openScreen();
	vi.advanceTimersByTime(1000);
	answer(mirrorFill(PIXEL, 0, 0xffff));
	takeSent();
	screen.watch(false);
	answer(mirrorFill(PIXEL, 1, 0xffff));
	vi.advanceTimersByTime(60_000);
	expect(takeSent()).toEqual(['mirror stop']);
	expect(onDraw).toHaveBeenCalledOnce();
	screen.watch(true);
	// The count went on meanwhile, which is no loss.
	answer(mirrorFill(PIXEL, 77, 0xffff));
	vi.advanceTimersByTime(1000);
	expect(takeSent()).toEqual(['mirror whole', 'mirror']);
	screen.close();
});

it('gives up on firmware that never answers, until it is told to try again', async () => {
	const { screen, answer, takeSent } = await openScreen();
	vi.advanceTimersByTime(4900);
	expect(screen.isUnanswered).toBe(false);
	vi.advanceTimersByTime(60_000);
	expect(screen.isUnanswered).toBe(true);
	expect(takeSent()).toEqual(['big whole', 'mirror whole', 'big whole', 'mirror whole', 'big whole']);
	screen.retry();
	answer(ROW);
	expect([screen.isUnanswered, screen.hasPicture, takeSent()]).toEqual([false, true, ['big whole']]);
	screen.close();
});

it('waits for firmware that answers but has drawn nothing yet', async () => {
	const { screen, answer, takeSent } = await openScreen();
	vi.advanceTimersByTime(1000);
	answer(mirrorMessage(0x50, [5, 1, 239, 239]));
	takeSent();
	vi.advanceTimersByTime(10_000);
	expect([screen.isUnanswered, screen.hasPicture]).toEqual([false, false]);
	expect(new Set(takeSent())).toEqual(new Set(['mirror']));
	expect(screen.isBlank).toBe(true);
	answer(mirrorFill(PIXEL, 0, 0xffff));
	expect([screen.hasPicture, screen.isBlank]).toEqual([true, false]);
	vi.advanceTimersByTime(10_000);
	expect(screen.isBlank).toBe(false);
	screen.close();
});

it('asks for the whole screen when it first hears what another page asked for', async () => {
	const { screen, answer, takeSent } = await openScreen();
	answer(mirrorFill(PIXEL, 9, 0xffff));
	vi.advanceTimersByTime(2000);
	expect(takeSent()).toEqual(['big whole', 'mirror whole', 'mirror']);
	screen.close();
});

it('keeps to the format that answered, also when messages of another one come', async () => {
	const { screen, onDraw, answer, takeSent } = await openScreen();
	answer(ROW);
	answer(mirrorFill(PIXEL, 9, 0xffff));
	vi.advanceTimersByTime(1000);
	expect([onDraw.mock.calls.length, takeSent()]).toEqual([1, ['big whole', 'big']]);
	screen.close();
});

it('goes on when another device is plugged in', async () => {
	const { screen, answer, change, takeSent } = await openScreen();
	answer(ROW);
	change();
	vi.advanceTimersByTime(1000);
	expect([screen.hasPicture, takeSent()]).toEqual([true, ['big whole', 'big']]);
	screen.close();
});

it('goes on after an ask that the browser refused to send', async () => {
	const browser = createBrowser();
	const { send } = browser.output;
	browser.output.send = () => {
		throw new Error('closed');
	};
	const { screen, takeSent } = await openScreen(browser);
	expect(screen.access).toBe('allowed');
	browser.output.send = send;
	vi.advanceTimersByTime(1000);
	expect(takeSent()).toEqual(['mirror whole']);
	screen.close();
});

it('gives up on an FM-1 with no output', async () => {
	const { screen } = await openScreen(createBrowser('Other'));
	vi.advanceTimersByTime(5000);
	expect(screen.isUnanswered).toBe(true);
	screen.close();
});

it('starts again when the FM-1 is plugged back in, maybe with other firmware', async () => {
	const { screen, answer, plug, takeSent } = await openScreen();
	answer(ROW);
	takeSent();
	plug(false);
	vi.advanceTimersByTime(3000);
	expect([screen.hasPicture, takeSent()]).toEqual([false, []]);
	expect(screen.picture.data[0]).toBe(0);
	plug(true);
	vi.advanceTimersByTime(1000);
	expect(takeSent()).toEqual(['big whole', 'mirror whole']);
	screen.close();
});

it('waits for the FM-1, and finds its output when Windows numbers the ports', async () => {
	const browser = createBrowser('FM-1 2');
	const screen = new ScreenLink(vi.fn(), browser.navigator);
	await screen.open();
	expect(browser.takeSent()).toEqual([]);
	screen.follow('FM-1');
	expect(browser.takeSent()).toEqual(['big whole']);
	screen.close();
});

it('stays closed when the browser answers late', async () => {
	const { navigator, takeSent } = createBrowser();
	const screen = new ScreenLink(vi.fn(), navigator);
	screen.follow('FM-1');
	const opening = screen.open();
	screen.close();
	await opening;
	vi.advanceTimersByTime(5000);
	expect(takeSent()).toEqual([]);
});
