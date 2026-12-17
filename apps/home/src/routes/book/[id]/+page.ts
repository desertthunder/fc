import { error } from '@sveltejs/kit';
import { examples } from '#lib/book/examples.js';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => examples.map(({ id }) => ({ id }));

export const load: PageLoad = ({ params }) => {
	const example = examples.find(({ id }) => id === params.id);
	if (!example) error(404, 'No example has this number.');
	return { example };
};
