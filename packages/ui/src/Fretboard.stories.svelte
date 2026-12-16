<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { harmonicNote, NOTE_NAMES_SHARP, pitchClass, TUNINGS } from '@fc/theory';
	import Fretboard from './Fretboard.svelte';
	import { type FretDot, type FretHarmonic, type FretPlace, type FretRole, spokenPlace } from './fretboard';

	const { Story } = defineMeta({ title: 'Music/Fretboard', component: Fretboard });

	const guitar = TUNINGS.guitar.strings;
	const dropD = [38, ...guitar.slice(1)];

	/** Every place between two frets that holds one of the pitch classes, with its note name as the label. */
	function marks(
		strings: readonly number[],
		pitchClasses: readonly number[],
		from: number,
		to: number,
		role: (pc: number) => FretRole
	): FretDot[] {
		return strings.flatMap((open, string) =>
			Array.from({ length: to - from + 1 }, (_, index) => from + index)
				.filter((fret) => pitchClasses.includes(pitchClass(open + fret)))
				.map((fret) => {
					const pc = pitchClass(open + fret);
					return { string, fret, role: role(pc), label: NOTE_NAMES_SHARP[pc] };
				})
		);
	}

	const everyRole: FretDot[] = [
		{ string: 1, fret: 3, role: 'root', label: 'C' },
		{ string: 2, fret: 2, role: 'tone', label: 'E' },
		{ string: 3, fret: 0, role: 'scale', label: 'G' },
		{ string: 4, fret: 1, role: 'next', label: 'C' },
		{ string: 5, fret: 0, role: 'quiet', label: 'E' },
		{ string: 0, fret: 1, role: 'added', label: 'F' }
	];

	/** A minor pentatonic, first position. */
	const pentatonic = marks(guitar, [9, 0, 2, 4, 7], 5, 8, (pc) => (pc === 9 ? 'root' : 'scale'));
	const pentatonicNext = pentatonic.map((dot) =>
		dot.string === 1 && dot.fret === 7 ? { ...dot, role: 'next' as const } : dot
	);

	/** A natural minor at fret 5: the pentatonic, with the B and F it adds as triangles. */
	const naturalMinor = marks(guitar, [9, 11, 0, 2, 4, 5, 7], 5, 8, (pc) =>
		pc === 9 ? 'root' : pc === 11 || pc === 5 ? 'added' : 'scale'
	);

	/** Every C, E and G up to fret 12. */
	const cMajor = marks(guitar, [0, 4, 7], 0, 12, (pc) => (pc === 0 ? 'root' : 'tone'));

	/** C major's five CAGED forms up the neck, each bracketed. Neighbors meet on the frets they share. */
	const cagedSpans = [
		{ from: 0, to: 3, label: 'C form' },
		{ from: 3, to: 5, label: 'A form' },
		{ from: 5, to: 8, label: 'G form' },
		{ from: 8, to: 10, label: 'E form' },
		{ from: 10, to: 13, label: 'D form' }
	];
	const cMajorTo13 = marks(guitar, [0, 4, 7], 0, 13, (pc) => (pc === 0 ? 'root' : 'tone'));

	/** Fingers for a G major chord, with the rest of the neck faded. */
	const gChord: FretDot[] = [
		{ string: 0, fret: 3, role: 'root', label: '2' },
		{ string: 1, fret: 2, role: 'tone', label: '1' },
		{ string: 5, fret: 3, role: 'tone', label: '3' },
		...[2, 3, 4].map((string) => ({ string, fret: 0, role: 'tone' as const }))
	];

	/** D on the open low string of drop D, and the octave shape. */
	const dropDDots: FretDot[] = [
		{ string: 0, fret: 0, role: 'root', label: 'D' },
		{ string: 1, fret: 0, role: 'quiet', label: 'A' },
		{ string: 2, fret: 0, role: 'root', label: 'D' },
		{ string: 0, fret: 5, role: 'scale', label: 'G' },
		{ string: 1, fret: 5, role: 'scale', label: 'D' },
		{ string: 2, fret: 5, role: 'scale', label: 'G' }
	];

	const ukulele: FretDot[] = [
		{ string: 0, fret: 0, role: 'tone', label: 'G' },
		{ string: 1, fret: 0, role: 'root', label: 'C' },
		{ string: 2, fret: 0, role: 'tone', label: 'E' },
		{ string: 3, fret: 3, role: 'root', label: 'C' }
	];

	/** Natural harmonics at frets 5, 7 and 12 on every string, each labeled with the note it sounds. */
	const naturals: FretHarmonic[] = guitar.flatMap((_, string) =>
		[5, 7, 12].map((touch) => ({
			string,
			touch,
			label: NOTE_NAMES_SHARP[pitchClass(harmonicNote(TUNINGS.guitar, string, touch))],
			next: string === 2 && touch === 12
		}))
	);

	/** The nodes that sound two octaves and a third: just behind frets 4 and 9. */
	const thirds: FretHarmonic[] = guitar.flatMap((_, string) =>
		[4, 9].map((touch) => ({
			string,
			touch,
			label: NOTE_NAMES_SHARP[pitchClass(harmonicNote(TUNINGS.guitar, string, touch))]
		}))
	);

	/** A C fretted at fret 3 on string 5 and touched at fret 15, with a G fretted at 5 on string 4 and touched at 17. */
	const artificial: FretHarmonic[] = [
		{ string: 1, fretted: 3, touch: 15, label: 'C' },
		{ string: 2, fretted: 5, touch: 17, label: 'G', next: true }
	];
	const artificialFretted: FretDot[] = [
		{ string: 1, fret: 3, role: 'tone', label: 'C' },
		{ string: 2, fret: 5, role: 'tone', label: 'G' }
	];

	let picked: FretPlace | null = $state(null);

	function pick(place: FretPlace) {
		picked = place;
	}

	function said(place: FretPlace | null): string {
		return place ? `Picked: ${spokenPlace(guitar, place, NOTE_NAMES_SHARP)}` : 'Nothing picked';
	}
</script>

<Story name="Every role">
	{#snippet template()}
		<Fretboard label="One dot of each role" to={5} dots={everyRole} />
	{/snippet}
</Story>

<Story name="Added notes">
	{#snippet template()}
		<Fretboard label="A natural minor: the pentatonic and the two notes it adds" from={4} to={9} dots={naturalMinor} />
	{/snippet}
</Story>

<Story name="Whole neck">
	{#snippet template()}
		<Fretboard label="Every C, E and G up to fret 12" dots={cMajor} />
	{/snippet}
</Story>

<Story name="Brackets">
	{#snippet template()}
		<Fretboard label="C major in five forms, bracketed" to={13} dots={cMajorTo13} spans={cagedSpans} />
	{/snippet}
</Story>

<Story name="Brackets, left-handed">
	{#snippet template()}
		<Fretboard label="C major in five forms, mirrored" to={13} dots={cMajorTo13} spans={cagedSpans} leftHanded />
	{/snippet}
</Story>

<Story name="One position">
	{#snippet template()}
		<Fretboard label="A minor pentatonic, frets 5 to 8" from={5} to={8} dots={pentatonicNext} fretWidth={64} />
	{/snippet}
</Story>

<Story name="Frets 3 to 9">
	{#snippet template()}
		<Fretboard label="Frets 3 to 9" from={3} to={9} dots={pentatonic} />
	{/snippet}
</Story>

<Story name="Fingers, other notes faded">
	{#snippet template()}
		<Fretboard
			label="G major, fingers"
			to={5}
			dots={[
				...gChord,
				...marks(guitar, [7, 11, 2], 1, 5, () => 'quiet').filter(
					(dot) => !gChord.some((g) => g.string === dot.string && g.fret === dot.fret)
				)
			]} />
	{/snippet}
</Story>

<Story name="Drop D">
	{#snippet template()}
		<Fretboard label="Drop D" strings={dropD} to={7} dots={dropDDots} />
	{/snippet}
</Story>

<Story name="Four strings">
	{#snippet template()}
		<Fretboard label="Ukulele, C major" strings={TUNINGS.ukulele.strings} to={5} dots={ukulele} />
	{/snippet}
</Story>

<Story name="One string">
	{#snippet template()}
		<Fretboard
			label="String 6 only. G is at fret 3"
			dim={[1, 2, 3, 4, 5]}
			dots={[
				{ string: 0, fret: 1, role: 'quiet', label: 'F' },
				{ string: 0, fret: 3, role: 'next', label: 'G' }
			]} />
	{/snippet}
</Story>

<Story name="Left-handed">
	{#snippet template()}
		<Fretboard label="A minor pentatonic, left-handed" leftHanded to={9} dots={pentatonicNext} />
	{/snippet}
</Story>

<Story name="Pick a place">
	{#snippet template()}
		<div style="display: grid; gap: var(--fc-space-3)">
			<Fretboard label="Pick a place" to={7} dots={picked ? [{ ...picked, role: 'next' }] : []} onpick={pick} />
			<p style="margin: 0; color: var(--fc-muted)">
				{said(picked)}
			</p>
		</div>
	{/snippet}
</Story>

<Story name="Natural harmonics">
	{#snippet template()}
		<Fretboard label="Natural harmonics at frets 5, 7 and 12 on every string" to={13} harmonics={naturals} />
	{/snippet}
</Story>

<Story name="Harmonics just behind a fret">
	{#snippet template()}
		<Fretboard label="Harmonics just behind frets 4 and 9" to={10} harmonics={thirds} />
	{/snippet}
</Story>

<Story name="Artificial harmonics">
	{#snippet template()}
		<Fretboard
			label="Artificial harmonics: fret a note, touch 12 frets higher"
			to={17}
			fretWidth={44}
			dots={artificialFretted}
			harmonics={artificial} />
	{/snippet}
</Story>

<Story name="No dots, no numbers">
	{#snippet template()}
		<Fretboard label="Empty neck" numbers={false} />
	{/snippet}
</Story>
