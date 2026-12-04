/** Where feedback about the site goes. */
export const FEEDBACK_ADDRESS = 'functionalcomposer@gmail.com';

/**
 * A link that opens an email to the feedback address, already saying which page it is about.
 *
 * The page address goes in the body so a report about a drill names the drill without the person copying it.
 *
 * @param page Full address of the page the person is on. Leave out when it is not known yet.
 * @example feedbackLink('https://practice.functionalcomposer.dev/today')
 */
export const feedbackLink = (page?: string): string => {
	const subject = encodeURIComponent('Practice feedback');
	const body = page ? `&body=${encodeURIComponent(`\n\n---\nPage: ${page}\n`)}` : '';
	return `mailto:${FEEDBACK_ADDRESS}?subject=${subject}${body}`;
};
