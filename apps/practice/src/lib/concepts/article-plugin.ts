import type { Plugin } from 'vite';
import { readArticle } from './article.ts';

const ARTICLE = /\/concepts\/articles\/([^/?]+)\.md$/;

/** Turns each article into its concept while the site is built, so pages load no Markdown reader. */
export const articles = (): Plugin => ({
	name: 'fc-articles',
	transform(code, id) {
		const name = ARTICLE.exec(id)?.[1];
		if (!name) return;
		try {
			return { code: `export default ${JSON.stringify(readArticle(name, code))};`, map: null };
		} catch (error) {
			this.error(`${name}.md: ${(error as Error).message}`);
		}
	}
});
