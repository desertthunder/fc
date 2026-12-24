import type { FitCounts, LimitedCount } from './lsdj-song';

export type FitWarning = { readonly title: string; readonly detail: string };

const isOver = ({ count, limit }: LimitedCount): boolean => count > limit;

/** What makes a fitted song impossible to enter as it is, or sound different from the file. */
export const fitWarnings = ({ phrases, chains, notesMoved }: FitCounts): FitWarning[] => {
	const warnings: FitWarning[] = [];
	if (isOver(phrases)) {
		warnings.push({
			title: 'Too many phrases',
			detail: `This song needs ${phrases.count} phrases and LSDj holds ${phrases.limit}. Pick fewer bars or a longer row.`
		});
	}
	if (isOver(chains)) {
		warnings.push({
			title: 'Too many chains',
			detail: `This song needs ${chains.count} chains and LSDj holds ${chains.limit}. Pick fewer bars or put more phrases in a chain.`
		});
	}
	if (notesMoved > 0) {
		warnings.push({
			title: 'Some notes were moved',
			detail:
				notesMoved === 1
					? '1 note starts between rows. It moved to the nearest row.'
					: `${notesMoved} notes start between rows. Each one moved to the nearest row.`
		});
	}
	return warnings;
};

/** How much of the chosen bars LSDj plays, as sentences. */
export const describeFit = (counts: FitCounts): string => {
	const { notesFitted, notesLeftOut, notesShiftedByOctaves, commandsLeftOut } = counts;
	const noteCount = notesFitted + notesLeftOut;
	if (noteCount === 0) return 'There are no notes to enter. Give a track a channel, or pick other bars.';
	const were = (count: number) => (count === 1 ? 'was' : 'were');
	const sentences = [
		notesLeftOut === 0
			? `All ${noteCount} notes fit.`
			: `${notesFitted} of ${noteCount} notes fit. ${notesLeftOut} ${were(notesLeftOut)} left out because a channel plays one note at a time.`
	];
	if (notesShiftedByOctaves > 0) {
		sentences.push(
			`${notesShiftedByOctaves} ${were(notesShiftedByOctaves)} moved by octaves to stay in the range LSDj plays.`
		);
	}
	if (commandsLeftOut > 0) {
		sentences.push(
			`${commandsLeftOut} tempo ${commandsLeftOut === 1 ? 'change or note end' : 'changes and note ends'} ${were(commandsLeftOut)} left out because a row holds one command.`
		);
	}
	return sentences.join(' ');
};
