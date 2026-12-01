import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

/** Storybook builds on this. Apps compile the components with their own Vite config. */
export default defineConfig({ plugins: [svelte()] });
