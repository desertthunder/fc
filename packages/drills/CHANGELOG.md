# @fc/drills

## 0.2.0

### Minor Changes

- e6bff91: A chord changes drill: a written list of chords such as `Em` and `Am`, each for one or more bars, played as guitar chord shapes. Chord changes and progression drills take a strum pattern of eight steps a bar, and each chord's event lists its down strokes, up strokes and misses. `@fc/theory` gains `parseChordSymbol`.
- 74b550e: Add drop D. `TUNINGS.dropD` tunes the sixth string to D, and `chordShape` takes a tuning: in drop D a power chord is one finger across strings 6, 5 and 4, and other chords keep their notes. A drill's settings can name a tuning, which `drillTuning` reads, and the practice player shows a drop D drill's tuning, retuning step and lowered string on the tab, the fretboard and the Guitar panel.
- 4f5d5fb: Add a find the note drill. In `@fc/drills`, `{ type: 'find', find }` asks one note a bar, either a note on a string or an interval up from a starting place, to be played on beat 3, and leaves out sharp and flat answers unless `accidentals` is set. `Fretboard` in `@fc/ui` takes `dim` to draw some strings faint. The practice player shows the question on beat 1 and the place on beat 3, dims the strings the note is not on, and announces both to screen readers. Its Find the note panel saves two switches: show the place on beat 3 (off, it shows once the bar is over) and sharps and flats.
- be25a7e: Add sixteenth-note strums and muted strums. A strum pattern can have sixteen steps a bar, and a step can be a muted strum as well as down, up or a miss. New patterns: `mutedTwoAndFour`, `sixteenths` and `sixteenthsMuted`. The strum row draws sixteen steps grouped by beat and counted "1 e & a", and a muted strum as a cross. "Play it for me" plays a muted strum as a short click of every string.
- a28d90e: A tab drill: notes written by string, fret, length and pick stroke for a guitar or ukulele, played one after another. Each note sounds the pitch at its string and fret, and a note off the neck or on a string the instrument lacks throws when the drill is built. `isChordDrill` says which drills are graded a chord at a time.
- bc8f55d: Technique marks in tab. A tab drill note can carry a hammer-on, pull-off, slide, bend (a half or whole step), vibrato or palm mute, and a slur with no second note after it on the same string throws when the drill is built. The tab strip draws each mark and reads it in its text description, such as "hammer-on to fret 7" or "bend a whole step to E". `playGuitar` takes `pitches` that the string moves to without a new pluck, and "Play it for me" plays tab drills on the plucked string, with slurs, bends that reach their pitch and palm mutes that stop short.
- 09543d6: Add the twelve-bar blues progression (I7, IV7 and V7) with a shuffle strum that swings the off-beats. A swung drill swings its metronome and its guide together, and the guitar chord view lays the twelve bars out in rows of four.

### Patch Changes

- Updated dependencies [e6bff91]
- Updated dependencies [74b550e]
- Updated dependencies [fa04719]
- Updated dependencies [70d67b5]
- Updated dependencies [a2afe7d]
- Updated dependencies [5411179]
- Updated dependencies [09543d6]
  - @fc/theory@0.4.0

## 0.1.2

### Patch Changes

- Updated dependencies [ec689a0]
  - @fc/theory@0.3.0

## 0.1.1

### Patch Changes

- Updated dependencies [baf2167]
  - @fc/theory@0.2.0

## 0.1.0

### Minor Changes

- 19cd1e5: Add `@fc/drills`: build a drill's timed notes, chords or hits from its settings, and grade a take against it.
- 857dac3: Beat practice: add three warm-ups and eleven PAS rudiments with accents and grace notes to `@fc/theory`, build them in `@fc/drills` (triplet grids and two-bar patterns), and add `BeatGrid` and `DrumPads` to `@fc/ui`.

### Patch Changes

- Updated dependencies [857dac3]
- Updated dependencies [78e4f3e]
  - @fc/theory@0.1.0
