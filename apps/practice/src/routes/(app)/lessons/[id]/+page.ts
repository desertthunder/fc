import { error } from '@sveltejs/kit';
import { findLesson, lessonNumber, LESSONS, trackOf } from '#lib/lessons/index.js';
import type { EntryGenerator, PageLoad } from './$types';

/** One page per lesson is built ahead of time. */
export const entries: EntryGenerator = () => LESSONS.map((lesson) => ({ id: lesson.id }));

export const load: PageLoad = ({ params }) => {
	const lesson = findLesson(params.id);
	if (!lesson) error(404, 'There is no lesson at this address.');
	const track = trackOf(lesson.id);
	if (!track) error(404, 'There is no lesson at this address.');
	const next = track.lessons[track.lessons.indexOf(lesson) + 1];
	return {
		lesson,
		track: { id: track.id, title: track.title },
		number: lessonNumber(lesson),
		next: next ? { id: next.id, title: next.title } : null
	};
};
