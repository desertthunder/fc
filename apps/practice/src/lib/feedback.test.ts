import { describe, expect, it } from 'vitest';
import { FEEDBACK_ADDRESS, feedbackLink } from './feedback';

describe('feedbackLink', () => {
	it('opens an email to the feedback address with a subject', () => {
		expect(feedbackLink()).toBe(`mailto:${FEEDBACK_ADDRESS}?subject=Practice%20feedback`);
	});

	it('puts the page in the body, with its drill, and leaves room to write above it', () => {
		const link = feedbackLink('https://practice.functionalcomposer.dev/play?drill=melody-moves/sequence-down');
		const body = decodeURIComponent(link.split('&body=')[1]);
		expect(body).toBe('\n\n---\nPage: https://practice.functionalcomposer.dev/play?drill=melody-moves/sequence-down\n');
		// One link, so nothing in the address may break out of the body.
		expect(link.match(/[?&]/g)).toHaveLength(2);
	});
});
