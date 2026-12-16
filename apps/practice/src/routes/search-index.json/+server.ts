import { json } from '@sveltejs/kit';
import { buildSearchFile } from '#lib/search/build.js';

/** Written to a static file when the site is built. */
export const prerender = true;

export const GET = () => json(buildSearchFile());
