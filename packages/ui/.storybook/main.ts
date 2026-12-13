import type { StorybookConfig } from '@storybook/svelte-vite';
import unocss from 'unocss/vite';
import { unoConfig } from '@fc/config/uno';

const config: StorybookConfig = {
	framework: '@storybook/svelte-vite',
	stories: ['../src/**/*.stories.svelte'],
	addons: ['@storybook/addon-svelte-csf', '@storybook/addon-a11y'],
	core: { disableTelemetry: true },
	viteFinal: (vite) => ({ ...vite, plugins: [...(vite.plugins ?? []), unocss(unoConfig())] })
};

export default config;
