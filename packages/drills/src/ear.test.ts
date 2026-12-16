import { pitchClass } from '@fc/theory';
import { describe, expect, it } from 'vitest';
import { buildDrill } from './build';
import type { CadenceName, EarDrillSettings } from './drill';
import {
	buildEarDrill,
	checkEarAnswer,
	EAR_MAX_ANSWERS,
	EAR_QUESTIONS,
	earChoices,
	earScore,
	type EarQuestion,
	seededRandom
} from './ear';

/** A random source that returns the given numbers in turn, then repeats them. */
const sequence =
	(...values: number[]) =>
	() => {
		const value = values[0];
		values.push(values.shift() as number);
		return value;
	};

/** The question asked first when the answer drawn is the first and the root drawn is `root`. */
const first = (settings: EarDrillSettings, root: number): EarQuestion =>
	buildEarDrill(settings, sequence(0, (root + 0.5) / 12)).questions[0];

const notes = (question: EarQuestion) => question.sounds.map((sound) => sound.midi);

describe('buildEarDrill', () => {
	const kinds: EarDrillSettings[] = [
		{ type: 'ear', kind: 'interval', direction: 'up', answers: [1, 2, 3, 4, 5, 6, 7] },
		{ type: 'ear', kind: 'chord', answers: ['', 'm', 'dim', 'aug'] },
		{ type: 'ear', kind: 'degree', answers: [1, 3, 5] },
		{ type: 'ear', kind: 'chordInKey', answers: [1, 4, 5] },
		{ type: 'ear', kind: 'scale', answers: ['major', 'minor'] },
		{ type: 'ear', kind: 'cadence', answers: ['authentic', 'plagal', 'half', 'deceptive'] }
	];

	it('asks ten questions, each one of the answers, never the same answer or root twice in a row', () => {
		for (const settings of kinds) {
			for (let seed = 1; seed <= 20; seed++) {
				const { questions, choices } = buildEarDrill(settings, seededRandom(seed));
				expect(questions).toHaveLength(EAR_QUESTIONS);
				const ids = choices.map((choice) => choice.id);
				for (const [i, question] of questions.entries()) {
					expect(ids).toContain(question.answer);
					if (i === 0) continue;
					expect(question.answer).not.toBe(questions[i - 1].answer);
					expect(question.root).not.toBe(questions[i - 1].root);
				}
			}
		}
	});

	it('asks the same questions again from the same seed', () => {
		const settings = kinds[0];
		expect(buildEarDrill(settings, seededRandom(7))).toEqual(buildEarDrill(settings, seededRandom(7)));
		expect(buildEarDrill(settings, seededRandom(7))).not.toEqual(buildEarDrill(settings, seededRandom(8)));
	});

	it('reaches every answer and every root', () => {
		const settings = kinds[0];
		const questions = Array.from(
			{ length: 20 },
			(_, seed) => buildEarDrill(settings, seededRandom(seed)).questions
		).flat();
		expect(new Set(questions.map((question) => question.answer)).size).toBe(7);
		expect(new Set(questions.map((question) => question.root)).size).toBe(12);
	});

	it('takes two to seven answers, each once', () => {
		const intervals = (answers: number[]): EarDrillSettings => ({
			type: 'ear',
			kind: 'interval',
			direction: 'up',
			answers
		});
		expect(() => buildEarDrill(intervals([1, 2, 3, 4, 5, 6, 7, 8]))).toThrow('2 to 7 answers, and this one has 8');
		expect(() => buildEarDrill(intervals([7]))).toThrow('this one has 1');
		expect(() => buildEarDrill(intervals([7, 7]))).toThrow('lists an answer twice');
		expect(EAR_MAX_ANSWERS).toBe(7);
	});

	it('refuses an answer its kind does not know', () => {
		expect(() => buildEarDrill({ type: 'ear', kind: 'interval', direction: 'up', answers: [7, 13] })).toThrow(
			'cannot ask for 13'
		);
		expect(() => buildEarDrill({ type: 'ear', kind: 'degree', answers: [1, 8] })).toThrow('cannot ask for 8');
		expect(() => buildEarDrill({ type: 'ear', kind: 'chordInKey', answers: [0, 1] })).toThrow('cannot ask for 0');
		const unknown = { type: 'ear', kind: 'chord', answers: ['m', 'toString'] } as unknown as EarDrillSettings;
		expect(() => buildEarDrill(unknown)).toThrow('cannot ask for "toString"');
	});

	it('leaves buildDrill to the timed drills', () => {
		expect(() => buildDrill(kinds[0])).toThrow('use buildEarDrill');
	});
});

describe('earChoices', () => {
	it('labels each kind of answer', () => {
		const labels = (settings: EarDrillSettings) => earChoices(settings).map((choice) => choice.label);
		expect(labels({ type: 'ear', kind: 'interval', direction: 'down', answers: [5, 6, 7, 12] })).toEqual([
			'Perfect fourth',
			'Tritone',
			'Perfect fifth',
			'Octave'
		]);
		expect(labels({ type: 'ear', kind: 'chord', answers: ['maj7', '7', 'm7', 'm7b5'] })).toEqual([
			'Major seventh',
			'Dominant seventh',
			'Minor seventh',
			'Half-diminished seventh'
		]);
		expect(labels({ type: 'ear', kind: 'degree', answers: [1, 3, 5] })).toEqual(['1', '3', '5']);
		expect(labels({ type: 'ear', kind: 'chordInKey', answers: [1, 2, 3, 4, 5, 6, 7] })).toEqual([
			'I',
			'ii',
			'iii',
			'IV',
			'V',
			'vi',
			'vii°'
		]);
		expect(labels({ type: 'ear', kind: 'scale', answers: ['dorian', 'minor'] })).toEqual([
			'Dorian',
			'Natural minor (Aeolian)'
		]);
		expect(labels({ type: 'ear', kind: 'cadence', answers: ['half', 'deceptive'] })).toEqual(['Half', 'Deceptive']);
		expect(earChoices({ type: 'ear', kind: 'chord', answers: ['', 'm'] })[0].id).toBe('');
	});
});

describe('ear questions', () => {
	it('plays an interval going up, going down or together', () => {
		const up = first({ type: 'ear', kind: 'interval', direction: 'up', answers: [7, 5] }, 7);
		expect(up.sounds).toEqual([
			{ time: 0, duration: 0.9, midi: [55] },
			{ time: 1, duration: 1.6, midi: [62] }
		]);
		expect(up.answer).toBe('7');
		expect(checkEarAnswer(up, '5')).toEqual({ right: false, text: 'It was a perfect fifth: G up to D.' });
		expect(checkEarAnswer(up, '7')).toEqual({ right: true, text: 'Right. It was a perfect fifth: G up to D.' });

		const down = first({ type: 'ear', kind: 'interval', direction: 'down', answers: [12, 3] }, 2);
		expect(notes(down)).toEqual([[74], [62]]);
		expect(checkEarAnswer(down, '3').text).toBe('It was an octave: D down to D.');

		const together = first({ type: 'ear', kind: 'interval', direction: 'together', answers: [6, 3] }, 0);
		expect(together.sounds).toEqual([{ time: 0, duration: 1.6, midi: [60, 66] }]);
		expect(checkEarAnswer(together, '3').text).toBe('It was a tritone: C and F♯ together.');
	});

	it('plays one chord, root position', () => {
		const minor = first({ type: 'ear', kind: 'chord', answers: ['m', ''] }, 9);
		expect(notes(minor)).toEqual([[57, 60, 64]]);
		expect(checkEarAnswer(minor, '').text).toBe('It was a minor chord: A, C and E.');
		const augmented = first({ type: 'ear', kind: 'chord', answers: ['aug', ''] }, 0);
		expect(checkEarAnswer(augmented, 'aug').text).toBe('Right. It was an augmented chord: C, E and G♯.');
		const seventh = first({ type: 'ear', kind: 'chord', answers: ['7', 'maj7'] }, 7);
		expect(notes(seventh)).toEqual([[55, 59, 62, 65]]);
		expect(checkEarAnswer(seventh, 'maj7').text).toBe('It was a dominant seventh chord: G, B, D and F.');
	});

	it('sets the key with I, IV, V, I and then plays the degree', () => {
		const degree = first({ type: 'ear', kind: 'degree', answers: [3, 5] }, 0);
		expect(degree.sounds.map((sound) => sound.time)).toEqual([0, 1, 2, 3, 4.5]);
		expect(degree.sounds.slice(0, 4).map((sound) => pitchClass(sound.midi[0]))).toEqual([0, 5, 7, 0]);
		expect(degree.sounds[4].midi).toEqual([64]);
		expect(checkEarAnswer(degree, '5').text).toBe('It was degree 3: E in C major.');
		const flat = first({ type: 'ear', kind: 'degree', answers: [7, 1] }, 10);
		expect(checkEarAnswer(flat, '7').text).toBe('Right. It was degree 7: A in B♭ major.');
	});

	it('plays the I chord and then another chord of the key, each over its root', () => {
		const ii = first({ type: 'ear', kind: 'chordInKey', answers: [2, 4] }, 0);
		expect(ii.sounds).toHaveLength(2);
		expect(ii.sounds.map((sound) => sound.midi[0])).toEqual([36, 38]);
		expect(ii.sounds[1].midi.slice(1).map(pitchClass).sort()).toEqual([2, 5, 9]);
		expect(ii.answer).toBe('2');
		expect(checkEarAnswer(ii, '4').text).toBe('It was ii: Dm in C major.');
	});

	it('plays a scale up an octave and back down', () => {
		const dorian = first({ type: 'ear', kind: 'scale', answers: ['dorian', 'major'] }, 2);
		expect(dorian.sounds.map((sound) => sound.midi[0])).toEqual([
			62, 64, 65, 67, 69, 71, 72, 74, 72, 71, 69, 67, 65, 64, 62
		]);
		expect(dorian.sounds[1]).toEqual({ time: 0.4, duration: 0.4, midi: [64] });
		expect(dorian.sounds.at(-1)?.duration).toBe(1.6);
		expect(checkEarAnswer(dorian, 'major').text).toBe('It was Dorian: D up to D and back down.');
	});

	it('plays the I chord and then the two chords of the cadence', () => {
		const roots = { authentic: [7, 0], plagal: [5, 0], half: [5, 7], deceptive: [7, 9] } as const;
		for (const [cadence, [a, b]] of Object.entries(roots)) {
			const other = cadence === 'half' ? 'plagal' : 'half';
			const asked = first({ type: 'ear', kind: 'cadence', answers: [cadence as CadenceName, other] }, 0);
			expect(asked.sounds.map((sound) => pitchClass(sound.midi[0]))).toEqual([0, a, b]);
		}
		const deceptive = first({ type: 'ear', kind: 'cadence', answers: ['deceptive', 'half'] }, 7);
		expect(checkEarAnswer(deceptive, 'half').text).toBe('It was a deceptive cadence: V to vi in G major.');
	});
});

describe('earScore', () => {
	it('counts the questions right out of ten', () => {
		const results = Array.from({ length: 10 }, (_, i) => ({ right: i < 7 }));
		expect(earScore(results)).toBe(0.7);
		expect(earScore(results.slice(0, 4))).toBe(0.4);
		expect(earScore([])).toBe(0);
	});
});
