import { error } from '@sveltejs/kit';
import { browser } from '$app/env';
import { conceptFigures } from '#lib/concept-export.js';
import { CONCEPTS, findConcept } from '#lib/concepts/index.js';
import { figureRequest } from '#lib/print.js';
import type { EntryGenerator, PageLoad } from './$types';

/** One page per concept is built ahead of time. Nothing links to them, so each is named here. */
export const entries: EntryGenerator = () => CONCEPTS.map((concept) => ({ id: concept.id }));

/**
 * The page is built ahead of time with no query, so only the browser reads `figure` and the rest. A static host
 * answers every query with the built page, so a figure that does not exist shows the not-found page from here.
 */
export const load: PageLoad = ({ params, url }) => {
	const concept = findConcept(params.id);
	if (!concept) error(404, 'There is no concept at this address.');
	if (!browser) return { concept };

	const request = figureRequest(url.searchParams);
	if (request === undefined) return { concept };
	const figure = request === 'invalid' ? undefined : conceptFigures(concept)[request.position - 1];
	if (request === 'invalid' || !figure) error(404, 'There is no figure at this address.');
	return { concept, alone: { ...request, figure } };
};
