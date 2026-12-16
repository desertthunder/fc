import { error } from '@sveltejs/kit';
import { CONCEPTS, findConcept } from '#lib/concepts/index.js';
import type { EntryGenerator, PageLoad } from './$types';

/** One page per concept is built ahead of time. */
export const entries: EntryGenerator = () => CONCEPTS.map((concept) => ({ id: concept.id }));

export const load: PageLoad = ({ params }) => {
	const concept = findConcept(params.id);
	if (!concept) error(404, 'There is no concept at this address.');
	return { concept };
};
