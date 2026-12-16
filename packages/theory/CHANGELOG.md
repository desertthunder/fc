# @fc/theory

## 0.4.0

### Minor Changes

- e6bff91: A chord changes drill: a written list of chords such as `Em` and `Am`, each for one or more bars, played as guitar chord shapes. Chord changes and progression drills take a strum pattern of eight steps a bar, and each chord's event lists its down strokes, up strokes and misses. `@fc/theory` gains `parseChordSymbol`.
- 74b550e: Add drop D. `TUNINGS.dropD` tunes the sixth string to D, and `chordShape` takes a tuning: in drop D a power chord is one finger across strings 6, 5 and 4, and other chords keep their notes. A drill's settings can name a tuning, which `drillTuning` reads, and the practice player shows a drop D drill's tuning, retuning step and lowered string on the tab, the fretboard and the Guitar panel.
- fa04719: Add fretboard maths: `noteAt` gives the note at a string and fret, `placesOf` finds every place a note sits in a range of frets, and `scalePositions` gives the five CAGED positions of any scale with a finger for each note. Each takes a tuning, and positions in a tuning with a lowered string keep that string's notes and move them along it.
- 70d67b5: Add guitar harmonics. `@fc/theory` lists the nodes a player touches (just behind 4, then 5, 7, just behind 9, 12, 19 and 24), and `harmonicNote` gives the pitch a natural or artificial harmonic sounds. `playGuitar` and `playStrum` in `@fc/audio` take `harmonic: true` for a purer tone. In `@fc/ui`, `Fretboard` draws a harmonic as a diamond on the fret wire, and `TabStrip` draws a diamond around the fret number, with the touched fret above an artificial harmonic. Both say what each harmonic sounds, and an artificial one names its fretted note and touched fret.
- a2afe7d: Adds power, sus2, sus4, 6 and add9 chords, the C and G forms, and `chordShapes()`, which gives every shape of a chord in order up the neck.
- 5411179: Add places on chosen strings: `intervalShape` shows where an interval's second note sits on the same string or the next, `triadShapes` gives the three shapes of a triad on three strings named by the tone on top, `scaleInPairs` runs a seven-note scale in thirds or sixths along two strings, and `arpeggio` picks a chord's notes out of a scale position.
- 09543d6: Add the twelve-bar blues progression (I7, IV7 and V7) with a shuffle strum that swings the off-beats. A swung drill swings its metronome and its guide together, and the guitar chord view lays the twelve bars out in rows of four.

## 0.3.0

### Minor Changes

- ec689a0: Add the Tonnetz lattice maths. `@fc/theory` places pitch classes on the lattice, gives the major or minor triad of each triangle, its parallel, relative and leading-tone neighbors, and voices a run of chords so each moves to the nearest inversion. The new `@fc/tonnetz` package holds a path of up to eight chords and writes it as one Strudel line of voiced chords, one per bar. `@fc/strudel/testing` evaluates code in Strudel 1.3.0 for tests.

## 0.2.0

### Minor Changes

- baf2167: Add chord shapes and chord diagrams for strings. `@fc/theory` gives a guitar or ukulele shape for any chord, with fingers and barres: familiar open chords first, then movable forms on guitar, and a solver for the ukulele and other tunings. `@fc/ui` has a `ChordDiagram` component that draws one.

## 0.1.0

### Minor Changes

- 857dac3: Beat practice: add three warm-ups and eleven PAS rudiments with accents and grace notes to `@fc/theory`, build them in `@fc/drills` (triplet grids and two-bar patterns), and add `BeatGrid` and `DrumPads` to `@fc/ui`.
- 78e4f3e: Add the drill music theory: note naming, modes and more scales, scale patterns, diatonic chords, roman numerals, progressions, keys voicings and rhythm patterns. `SCALES` entries are now objects with `name` and `intervals`.
