<script lang="ts" module>
	/** The space between two staff lines. */
	const GAP = 10;
	/** One step, a line to the next space, is half a gap. */
	const STEP = GAP / 2;
	/** Room for the brace in front of a grand staff. */
	const BRACE = 20;
	/** Room for the clef, from the start of the staff lines. */
	const CLEF_WIDTH = 40;
	/** How far apart the signs of a key signature sit. */
	const KEY_SPACING = 9;
	/** Room above a treble staff for the top of its clef, and below it for the tail. */
	const CLEF_ROOM = 16;
	/** Room kept above and below a bass staff. */
	const BASS_ROOM = 6;
	/** The width of a notehead, which is also how far the upper note of a second steps aside. */
	const HEAD = 12;
	/** From a notehead's center to the nearest accidental, and from one column of accidentals to the next. */
	const SIGN_GAP = 14;
	const SIGN_COLUMN = 10;
	/** The height of the names under the notes, and the gap above them. */
	const NAME_SIZE = 12;
	const NAME_GAP = 10;
	/** About the width of one letter of a name, to keep names from running into each other. */
	const LETTER = 7.5;
	const MARGIN = 8;
	/** From the bottom line of the treble staff to the top line of the bass staff on a grand staff. */
	const STAVES_APART = 5 * GAP;
</script>

<script lang="ts">
	import type { Accidental } from './staff';
	import {
		accidentalIn,
		type Clef,
		describeStaffFigure,
		keySteps,
		ledgerLines,
		parsePitch,
		type Pitch,
		STAFF_LINES,
		type StaffChord,
		staffFor,
		stavesOf
	} from './staff-figure';
	import { accidentalPath, BASS_CLEF, TREBLE_CLEF } from './staff-marks';

	type Props = {
		/** What the figure shows, read out before the clef, the key signature and the notes. */
		label?: string;
		clef?: Clef;
		/** How many sharps (above 0) or flats (below 0) the key signature has, up to seven. */
		key?: number;
		/** Whole notes or chords from left to right, each with an optional name under it. */
		chords?: readonly StaffChord[];
	};

	let { label, clef = 'treble', key = 0, chords = [] }: Props = $props();

	const staves = $derived(stavesOf(clef));
	/** Where each staff's top line is drawn. The top staff's is at y 0. */
	const staffTop = (staff: 'treble' | 'bass') => (staff === 'bass' && clef === 'grand' ? 4 * GAP + STAVES_APART : 0);
	/** Where a line or space of a staff is drawn. */
	const lineY = (step: number, staff: 'treble' | 'bass') => staffTop(staff) + (STAFF_LINES[staff].top - step) * STEP;
	/** Where a note is drawn, on the staff it is written on. */
	const noteY = (step: number) => lineY(step, staffFor(step, clef));

	const left = $derived(clef === 'grand' ? BRACE : MARGIN);
	const keyX = $derived(left + CLEF_WIDTH);
	const notesX = $derived(keyX + Math.abs(key) * KEY_SPACING + (key === 0 ? 0 : MARGIN));

	type Head = { pitch: Pitch; dx: number; sign?: Accidental; signX: number };
	type Placed = { cx: number; heads: Head[]; ledgers: { y: number; from: number; to: number }[]; name?: string };

	/** Each chord's noteheads, accidentals and ledger lines, placed left to right. */
	const placed = $derived.by(() => {
		let x = notesX;
		return chords.map(({ pitches, name }): Placed => {
			const read = pitches
				.map(parsePitch)
				.filter((pitch) => pitch !== undefined)
				.sort((a, b) => a.step - b.step);
			const heads: Head[] = [];
			for (const pitch of read) {
				const below = heads.at(-1);
				/** The upper note of a second on the same staff steps aside so both heads show. */
				const second =
					below &&
					pitch.step - below.pitch.step === 1 &&
					below.dx === 0 &&
					staffFor(pitch.step, clef) === staffFor(below.pitch.step, clef);
				const dx = second ? HEAD : 0;
				heads.push({ pitch, dx, sign: accidentalIn(pitch, key), signX: 0 });
			}
			/** Accidentals from the top down, each in the nearest column where it clears the ones already placed. */
			const columns: number[][] = [];
			for (const head of [...heads].reverse()) {
				if (!head.sign) continue;
				const y = noteY(head.pitch.step);
				let column = columns.findIndex((ys) => ys.every((other) => Math.abs(other - y) >= 6 * STEP));
				if (column < 0) column = columns.push([]) - 1;
				columns[column].push(y);
				head.signX = -(SIGN_GAP + column * SIGN_COLUMN);
			}
			const before = columns.length > 0 ? SIGN_GAP + columns.length * SIGN_COLUMN : HEAD;
			const after = HEAD + (heads.some((head) => head.dx > 0) ? HEAD : 0);
			const width = Math.max(before + after, (name?.length ?? 0) * LETTER + MARGIN);
			const cx = x + before + (width - before - after) / 2;
			x += width;
			const reach = Math.max(0, ...heads.map((head) => head.dx));
			const ys = new Set(
				heads.flatMap((head) => {
					const staff = staffFor(head.pitch.step, clef);
					return ledgerLines(head.pitch.step, staff).map((line) => lineY(line, staff));
				})
			);
			const ledgers = [...ys].map((y) => ({ y, from: cx - 11, to: cx + reach + 11 }));
			return { cx, heads, ledgers, name };
		});
	});

	const lastX = $derived(placed.length > 0 ? Math.max(...placed.map((chord) => chord.cx)) + 2 * HEAD : notesX + HEAD);
	const width = $derived(lastX + MARGIN);
	const named = $derived(chords.some((chord) => chord.name));

	const extent = $derived.by(() => {
		const first = STAFF_LINES[staves[0]];
		const last = STAFF_LINES[staves.at(-1)!];
		let high = lineY(first.top, staves[0]) - (staves[0] === 'treble' ? CLEF_ROOM : BASS_ROOM);
		let low = lineY(last.bottom, staves.at(-1)!) + (staves.at(-1) === 'treble' ? CLEF_ROOM : BASS_ROOM);
		for (const chord of placed)
			for (const head of chord.heads) {
				high = Math.min(high, noteY(head.pitch.step) - 3 * STEP);
				low = Math.max(low, noteY(head.pitch.step) + 2 * STEP);
			}
		return { high, low, names: low + NAME_GAP + NAME_SIZE * 0.75 };
	});

	/** How far everything is moved down so the highest mark is inside the drawing. */
	const shift = $derived(MARGIN - extent.high);
	const height = $derived((named ? extent.names + NAME_SIZE * 0.4 : extent.low) - extent.high + 2 * MARGIN);
	const described = $derived(
		[label, describeStaffFigure(clef, key, chords)].filter((part) => part && part.trim()).join('. ')
	);

	const systemTop = $derived(staffTop(staves[0]));
	const systemBottom = $derived(staffTop(staves.at(-1)!) + 4 * GAP);
</script>

<svg class="staff" role="img" aria-label={described} viewBox="0 0 {width} {height}" {width}>
	<g transform="translate(0 {shift})">
		{#each staves as staff (staff)}
			{@const y0 = staffTop(staff)}
			{#each { length: 5 }, i (i)}
				<line class="line" x1={left} y1={y0 + i * GAP} x2={lastX} y2={y0 + i * GAP} />
			{/each}
			{#if staff === 'treble'}
				<path class="clef" d={TREBLE_CLEF} transform="translate({left + 8} {y0})" />
				<circle class="clef-dot" cx={left + 8 + 8.5} cy={y0 + 46.5} r="2.6" />
			{:else}
				<path class="clef" d={BASS_CLEF} transform="translate({left + 6} {y0})" />
				<circle class="clef-dot" cx={left + 6 + 4.5} cy={y0 + 10} r="3.4" />
				<circle class="clef-dot" cx={left + 6 + 24} cy={y0 + 5} r="1.6" />
				<circle class="clef-dot" cx={left + 6 + 24} cy={y0 + 15} r="1.6" />
			{/if}
			{#each keySteps(key, staff) as step, i (i)}
				<path class="sign" d={accidentalPath(key > 0 ? '♯' : '♭', keyX + 5 + i * KEY_SPACING, lineY(step, staff))} />
			{/each}
		{/each}
		<line class="line edge" x1={left} y1={systemTop} x2={left} y2={systemBottom} />
		<line class="line" x1={lastX} y1={systemTop} x2={lastX} y2={systemBottom} />
		{#if clef === 'grand'}
			{@const mid = (systemTop + systemBottom) / 2}
			<path
				class="brace"
				d="M{left - 4} {systemTop}Q{left - 10} {systemTop} {left - 10} {systemTop + 10}V{mid - 8}Q{left -
					10} {mid} {left - 15} {mid}Q{left - 10} {mid} {left - 10} {mid + 8}V{systemBottom - 10}Q{left -
					10} {systemBottom} {left - 4} {systemBottom}" />
		{/if}

		{#each placed as chord, c (c)}
			{#each chord.ledgers as ledger (ledger.y)}
				<line class="line" x1={ledger.from} y1={ledger.y} x2={ledger.to} y2={ledger.y} />
			{/each}
			{#each chord.heads as head, h (h)}
				{@const cx = chord.cx + head.dx}
				{@const cy = noteY(head.pitch.step)}
				{#if head.sign}
					<path class="sign" d={accidentalPath(head.sign, chord.cx + head.signX, cy)} />
				{/if}
				<ellipse class="head" {cx} {cy} rx="6.4" ry="4.4" transform="rotate(-20 {cx} {cy})" />
			{/each}
			{#if chord.name}
				<text class="name" x={chord.cx} y={extent.names} text-anchor="middle">{chord.name}</text>
			{/if}
		{/each}
	</g>
</svg>

<style>
	.staff {
		display: block;
		max-width: 100%;
		height: auto;
	}

	.line {
		stroke: var(--fc-edge);
		stroke-width: 1;
	}

	.line.edge {
		stroke-width: 1.5;
	}

	.clef,
	.brace {
		fill: none;
		stroke: var(--fc-muted);
		stroke-width: 2.2;
		stroke-linecap: round;
	}

	.brace {
		stroke-width: 2.6;
		stroke-linejoin: round;
	}

	.clef-dot {
		fill: var(--fc-muted);
	}

	.head {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 2;
	}

	.sign {
		fill: none;
		stroke: var(--fc-fg);
		stroke-width: 1.4;
	}

	.name {
		fill: var(--fc-fg);
		font-family: var(--fc-font-ui);
		font-weight: 500;
		font-size: 12px;
	}
</style>
