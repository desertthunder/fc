import { error } from '@sveltejs/kit';
import { COURSE, findLesson } from '#lib/lessons/index.js';
import type { EntryGenerator, PageLoad } from './$types';

/** One page per lesson is built ahead of time. */
export const entries: EntryGenerator = () => COURSE.lessons.map((lesson) => ({ id: lesson.id }));

export const load: PageLoad = ({ params }) => {
	const lesson = findLesson(params.id);
	if (!lesson) error(404, 'There is no lesson at this address.');
	return { lesson, week: COURSE.lessons.indexOf(lesson) + 1 };
};
