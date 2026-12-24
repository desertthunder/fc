import { describe, expect, it } from 'vitest';
import { readArticle } from './article';

const FRONT = `---
title: Slow practice
summary: Why slow comes first.
aka: Going slowly, Half speed
tags: practicing, technique
---
`;
const SOURCE = '[^duke]: [How much](https://example.org/a), by Robert A. Duke and A. Simmons. _A journal, 2009_';
const read = (body: string) => readArticle('slow-practice', `${FRONT}\n${body}\n`);

describe('readArticle', () => {
	it('reads the front matter, with the file name as the id', () => {
		expect(read('Text.')).toMatchObject({
			id: 'slow-practice',
			title: 'Slow practice',
			summary: 'Why slow comes first.',
			aka: ['Going slowly', 'Half speed'],
			tags: ['practicing', 'technique'],
			buildsOn: []
		});
	});

	it('starts a section at each heading and joins a paragraph written over several lines', () => {
		expect(read('Opening\ntext.\n\n## One\n\nSee [[arpeggios]] and [Tonnetz](https://example.org).').sections).toEqual([
			{ blocks: [{ text: 'Opening text.' }] },
			{ heading: 'One', blocks: [{ text: 'See [[arpeggios]] and [Tonnetz](https://example.org).' }] }
		]);
	});

	it('numbers sources in the order they are cited, whatever order they are listed in', () => {
		const article = read(
			`One. [^smu]\n\nTwo. [^duke][^smu]\n\n${SOURCE}\n[^smu]: [Sleep](https://example.org/b). _SMU, 2013_`
		);
		expect(article.sections[0].blocks).toEqual([
			{ text: 'One.', cites: [1] },
			{ text: 'Two.', cites: [2, 1] }
		]);
		expect(article.sources).toEqual([
			{ title: 'Sleep', publisher: 'SMU, 2013', url: 'https://example.org/b' },
			{
				title: 'How much',
				author: 'Robert A. Duke and A. Simmons',
				publisher: 'A journal, 2009',
				url: 'https://example.org/a'
			}
		]);
	});

	it('reads a table with its caption', () => {
		expect(read('| A | B |\n| --- | --- |\n| 1 | 2 |\n\nTable: Two cells.').sections[0].blocks).toEqual([
			{ kind: 'table', caption: 'Two cells.', head: ['A', 'B'], rows: [['1', '2']] }
		]);
	});

	it('reads notes, chords, rests and lengths in an example', () => {
		const example = '```example\ntitle: Shapes\ndetail: Slowly\nnotes: C4 F#4:2 - Bb3+D4\nbeats: 0.5\nbpm: 60\n```';
		expect(read(example).sections[0].blocks).toEqual([
			{
				kind: 'example',
				title: 'Shapes',
				detail: 'Slowly',
				bpm: 60,
				steps: [{ beats: 0.5, notes: [60] }, { beats: 2, notes: [66] }, { beats: 0.5 }, { beats: 0.5, notes: [58, 62] }]
			}
		]);
	});

	it.each([
		['a source that is not listed', 'Text. [^nobody]', 'nobody is cited but not listed'],
		['a source nothing cites', `Text.\n\n${SOURCE}`, 'duke is never cited'],
		['a source written another way', 'Text. [^a]\n\n[^a]: Duke, 2009', 'source a is not written as'],
		['a source in the middle of a paragraph', `Text [^duke] goes on.\n\n${SOURCE}`, 'end of the paragraph'],
		['bold text', 'Some **bold** text.', '"**bold**" cannot be drawn'],
		['a list', '- One\n- Two', 'cannot be drawn'],
		['a heading of another level', '# One', 'cannot be drawn'],
		['a note that is not one', '```example\ntitle: A\ndetail: B\nnotes: H4\n```', '"H4" is not a note']
	])('refuses %s', (_, body, message) => {
		expect(() => read(body)).toThrow(message);
	});

	it('refuses front matter with a field it does not know', () => {
		expect(() => readArticle('a', '---\ntitle: A\ntag: scales\n---\n')).toThrow('"tag: scales" is not one of');
	});

	it('refuses a tag the Library does not have', () => {
		expect(() => readArticle('a', '---\ntitle: A\nsummary: B\ntags: practising\n---\n')).toThrow(
			'"practising" is not a tag'
		);
	});
});
