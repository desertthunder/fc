import type { Preview } from '@storybook/svelte-vite';
import 'virtual:uno.css';
import '../src/fonts.css';
import '../src/tokens.css';
import '../src/base.css';

const preview: Preview = {
	parameters: { layout: 'centered', backgrounds: { disable: true }, controls: { expanded: true } }
};

export default preview;
