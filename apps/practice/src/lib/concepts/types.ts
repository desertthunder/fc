import type { Figure, LessonDrill, Paragraph, Section, Source, TableFigure, TabFigure } from './content';

/** The fixed list of tags, in the order the Library lists its topics. Adding a tag is one line here. */
export const TAGS = [
	{ id: 'rhythm', name: 'Rhythm' },
	{ id: 'notes', name: 'Notes and intervals' },
	{ id: 'scales', name: 'Scales' },
	{ id: 'chords', name: 'Chords' },
	{ id: 'harmony', name: 'Harmony' },
	{ id: 'melody', name: 'Melody' },
	{ id: 'form', name: 'Form' },
	{ id: 'reading', name: 'Reading' },
	{ id: 'technique', name: 'Technique' },
	{ id: 'practicing', name: 'Practicing' }
] as const;

export type Tag = (typeof TAGS)[number]['id'];

/** The instruments a concept can have a part for, in the order a page offers them. */
export const PART_INSTRUMENTS = ['keys', 'guitar', 'pad'] as const;

export type PartInstrument = (typeof PART_INSTRUMENTS)[number];

/** How the instrument switch names each part. */
export const PART_NAMES: Readonly<Record<PartInstrument, string>> = { keys: 'Keys', guitar: 'Guitar', pad: 'Pad' };

/** How a concept lies on one instrument: its own text and figures, and the drills played on it. */
export type Part = { sections: Section[]; drills: LessonDrill[] };

/** One idea with one page. It relates to other concepts only through the ones it builds on. */
export type Concept = {
	/** Used in the concept's address, so never change one that has shipped. */
	id: string;
	title: string;
	/** Other names, searched and shown under the title, such as "Aeolian". */
	aka: string[];
	/** One line for lists and search results. */
	summary: string;
	/** One to three, with no repeats. The first is the main tag, which the Library groups by. */
	tags: Tag[];
	/** The idea itself: text and figures that are true on any instrument. */
	sections: Section[];
	/** Only the instruments the concept covers have a part. */
	parts: Partial<Record<PartInstrument, Part>>;
	/** Drills answered by ear. They sound on whichever instrument is picked, so every part shows them. */
	ear: LessonDrill[];
	/** Flash cards written for this concept. Generated cards are not here: they come from the decks. */
	cards: Card[];
	/** Ids of the concepts this one builds on. "Leads to" is the reverse and is never written down. */
	buildsOn: string[];
	/** Every source the concept's text relies on. A paragraph's `cites` count from 1 in this list. */
	sources: Source[];
};

/** A block on a card: a line of text, or one of the figures a concept page draws other than tab and tables. */
export type CardBlock = Omit<Paragraph, 'cites'> | Exclude<Figure, TabFigure | TableFigure>;

/** One side of a card, read top to bottom. */
export type CardSide = CardBlock[];

/** A flash card. It belongs to one concept, so it takes that concept's tags, page and parts. */
export type Card = {
	/**
	 * `<concept id>:<slug>` for a written card and `gen:<deck>:<inputs>` for a generated one. Reviews refer to it, so
	 * never change one that has shipped.
	 */
	id: string;
	/** The id of the concept it belongs to. */
	concept: string;
	/** Set when the card belongs to one of the concept's parts, and shows only when the site is on that instrument. */
	instrument?: PartInstrument;
	front: CardSide;
	back: CardSide;
};
