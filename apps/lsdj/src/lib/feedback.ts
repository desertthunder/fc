/** Where feedback about the site goes. */
export const FEEDBACK_ADDRESS = 'functionalcomposer@gmail.com';

export const feedbackLink = (): string =>
	`mailto:${FEEDBACK_ADDRESS}?subject=${encodeURIComponent('MIDI to LSDj feedback')}`;
