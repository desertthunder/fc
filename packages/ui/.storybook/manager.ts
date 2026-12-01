import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
	theme: create({
		base: 'dark',
		brandTitle: '(λ functional composer) ui',
		brandUrl: 'https://functionalcomposer.dev',
		appBg: '#161616',
		appContentBg: '#161616',
		appPreviewBg: '#161616',
		barBg: '#161616',
		appBorderColor: '#393939',
		colorPrimary: '#78a9ff',
		colorSecondary: '#78a9ff',
		textColor: '#f2f4f8',
		textMutedColor: '#a2a9b0',
		fontBase: 'system-ui, sans-serif',
		fontCode: 'ui-monospace, monospace'
	})
});
