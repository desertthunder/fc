import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

/** Unit tests run in Node. Tests that render audio need a real `OfflineAudioContext`, so they run in Chromium. */
export default defineConfig({
	test: {
		projects: [
			{ test: { name: 'unit', include: ['src/**/*.test.ts'], exclude: ['src/**/*.browser.test.ts'] } },
			{
				test: {
					name: 'browser',
					include: ['src/**/*.browser.test.ts'],
					browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: 'chromium' }] }
				}
			}
		]
	}
});
