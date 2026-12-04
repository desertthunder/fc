import { marked } from 'marked';
// The page is the repository's CREDITS.md, read when the site is built, so the two cannot drift apart.
import source from '../../../../../CREDITS.md?raw';

export const load = () => {
	const html = marked.parse(source, { async: false, gfm: true });
	// Tables are wider than a phone, so each gets a box of its own to scroll in.
	return { html: html.replaceAll('<table>', '<div class="table"><table>').replaceAll('</table>', '</table></div>') };
};
