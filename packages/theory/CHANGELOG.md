# @fc/theory

## 0.7.0

### Minor Changes

- 221bce0: Add five generated card decks: intervals, key signatures, major keys by sharps and flats, major and natural minor scales, and notes on the treble and bass staves. `@fc/theory` gains letter-based spelling: `noteAbove`, `spellScale`, `majorKeyOf`, `relativeMinor`, `readNote`, `namePitchClass` and `nameOnLetter`.

## 0.6.0

### Minor Changes

- f9fb609: Write Diminished and augmented chords, Sus and add chords, Extended chords and Slash chords. Guitar chord changes drills play a slash chord's bass note, and keys chord changes drills leave out the notes players drop from a ninth, an eleventh or a thirteenth.

## 0.5.0

### Minor Changes

- e59fab8: Add six chord types: 9, maj9, m9, 11, 13 and 7sus4. `@fc/theory` gives each its intervals, its symbol and, through the new `chordTypeName`, its name, and `parseChordSymbol` reads them, such as `Dm9` and `G13`. The new `voicedIntervals` leaves out the notes players leave out: the fifth of a 9, the third of an 11, and the fifth and eleventh of a 13. `chordShapes` gives none of them a guitar shape yet, and `chordShape` now throws where there is no shape instead of returning open strings. The Chords page lists the six types, draws and plays each on keys with that voicing, and on guitar says "No guitar shape yet" and marks the roots on the neck.
- 42aaa1d: Add 19 scales, for 31 in all: the modes of harmonic and melodic minor, whole tone, both diminished scales, chromatic, harmonic major, double harmonic and Hungarian minor. Each scale has one of five groups and can have other names. `findScale` finds a scale by any of its names and `parseScale` reads text such as `G lydian b7`. A seven-note scale numbers its degrees 1 to 7, so Altered has a ♭4, and any scale plays in a scale drill.
- 5472b70: Write the Triplets, Polyrhythm and Odd meters concepts. The rhythm figure draws a left hand above the right for two pulses at once. Add the rhythms `tripletsInTwos` and `twoAgainstThree`, and remove `fiveFourTwoThree`.
- 3c3648f: Add four Rhythm concepts: Note values and rests, Time signatures, Syncopation, and Swing and shuffle. Each has counted rhythm figures, examples with Play, three or four drills on the pad, and a strum drill on guitar for Syncopation and for Swing and shuffle. Time signatures plays its drills in 3/4 and 6/8 and says 6/8 is felt as two beats of three. `@fc/theory` gains the rhythms `halfQuarters`, `quarterEighths`, `dottedQuarter`, `offbeatAccents`, `anticipation` and `swingRide`, and `@fc/drills` gains the strum pattern `syncopated`, down, up, up, down up.
- 79445af: Rhythm drills can be in 3/4, 6/8, 5/4 and 7/8 as well as 4/4, in eighth-note or quarter-note triplets, and as polyrhythms. A rhythm in `@fc/theory` takes a `meter`, a `split` (steps in each counted beat, replacing `stepsPerBar`) and `groups`, such as 3+2 in 5/4, and a polyrhythm writes the left hand's pattern in `left`. `rhythmMeter` and `METERS` give a rhythm's beats, steps and groups. Thirteen rhythms are added: waltz and eighths in 3/4, two in 6/8, 5/4 in 3+2 and 2+3, 7/8 in 2+2+3 and 3+2+2, eighth and quarter triplets, a shuffle, 3 against 2 and 4 against 3. A drill now has `meter`, `beatsPerBar` and `groups`, and `groupStarts` finds where each group begins; its beats are the counted beats, eighth notes in x/8, and `foot` lists beats rather than sixteenths, two in a bar of 6/8. Grading needs two hits where both hands play together. The click accents the first beat of each later group with the new `accent` click option, the count-in is one bar of the drill's meter, `BeatGrid` takes `groups` and sets each group apart with a line, and the pad view shows a polyrhythm's hands on rows marked L and R.
- eb82c2e: Build the concept search index with MiniSearch. The build writes `search-index.json` from the concept registry, and the app loads it once. Search matches every word typed by its start, allows one wrong letter in longer words, reads sharps, flats, roman numerals and hyphens one way, and lists each concept once with the line that matched. A chord, a progression or a scale with a root gives a shortcut to its lookup page. `@fc/theory` gains `parseProgression`. No page changes yet.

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
