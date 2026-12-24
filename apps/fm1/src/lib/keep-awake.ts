/**
 * Keeps the display of this device on until the returned function is called. The browser lets go each time the page is
 * hidden, so this asks again when it is back.
 */
export function keepAwake(): () => void {
	let lock: WakeLockSentinel | undefined;
	let isOver = false;

	const take = async () => {
		if (document.visibilityState !== 'visible') return;
		try {
			const next = await navigator.wakeLock.request('screen');
			if (isOver) await next.release();
			else lock = next;
		} catch {
			// The device refuses, for example when its battery is low.
		}
	};

	const follow = () => void take();

	follow();
	document.addEventListener('visibilitychange', follow);
	return () => {
		isOver = true;
		document.removeEventListener('visibilitychange', follow);
		void lock?.release();
	};
}
