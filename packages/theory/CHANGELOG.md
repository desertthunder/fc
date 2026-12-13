# @fc/theory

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
