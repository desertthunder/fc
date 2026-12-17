# @fc/drills

## 0.5.1

### Patch Changes

- Updated dependencies [221bce0]
  - @fc/theory@0.7.0

## 0.5.0

### Minor Changes

- f9fb609: Write Diminished and augmented chords, Sus and add chords, Extended chords and Slash chords. Guitar chord changes drills play a slash chord's bass note, and keys chord changes drills leave out the notes players drop from a ninth, an eleventh or a thirteenth.
- 311a82f: Scale drills take `octave: 1` to start an octave higher, from middle C's octave.

### Patch Changes

- Updated dependencies [f9fb609]
  - @fc/theory@0.6.0

## 0.4.0

### Minor Changes

- 2752def: Add an ear drill. `{ type: 'ear', kind, answers }` plays a sound and asks what it was, in six kinds: an interval going up, going down or together, a chord's type, a scale degree after I IV V I, a chord of the key after its I chord, a scale up and down, and a cadence after the I chord. `buildEarDrill` draws ten questions from the two to seven answers, never the same answer or key twice in a row, from a random source that `seededRandom` can make repeatable. Each question lists the notes to play in seconds and its answer, `checkEarAnswer` says right or wrong in words such as "It was a perfect fifth: G up to D.", and `earScore` gives the questions right out of ten. An ear drill has no tempo, count-in or instrument, and `buildDrill` refuses one.
- 30dbfd4: Chord changes drills play on keys with `instrument: 'keys'`: each chord voiced near middle C and led the shortest way from the one before, with a slash chord's bass note at the bottom.
- 3c3648f: Add four Rhythm concepts: Note values and rests, Time signatures, Syncopation, and Swing and shuffle. Each has counted rhythm figures, examples with Play, three or four drills on the pad, and a strum drill on guitar for Syncopation and for Swing and shuffle. Time signatures plays its drills in 3/4 and 6/8 and says 6/8 is felt as two beats of three. `@fc/theory` gains the rhythms `halfQuarters`, `quarterEighths`, `dottedQuarter`, `offbeatAccents`, `anticipation` and `swingRide`, and `@fc/drills` gains the strum pattern `syncopated`, down, up, up, down up.
- 79445af: Rhythm drills can be in 3/4, 6/8, 5/4 and 7/8 as well as 4/4, in eighth-note or quarter-note triplets, and as polyrhythms. A rhythm in `@fc/theory` takes a `meter`, a `split` (steps in each counted beat, replacing `stepsPerBar`) and `groups`, such as 3+2 in 5/4, and a polyrhythm writes the left hand's pattern in `left`. `rhythmMeter` and `METERS` give a rhythm's beats, steps and groups. Thirteen rhythms are added: waltz and eighths in 3/4, two in 6/8, 5/4 in 3+2 and 2+3, 7/8 in 2+2+3 and 3+2+2, eighth and quarter triplets, a shuffle, 3 against 2 and 4 against 3. A drill now has `meter`, `beatsPerBar` and `groups`, and `groupStarts` finds where each group begins; its beats are the counted beats, eighth notes in x/8, and `foot` lists beats rather than sixteenths, two in a bar of 6/8. Grading needs two hits where both hands play together. The click accents the first beat of each later group with the new `accent` click option, the count-in is one bar of the drill's meter, `BeatGrid` takes `groups` and sets each group apart with a line, and the pad view shows a polyrhythm's hands on rows marked L and R.
- bb761b3: Give keys drills a left hand. Every note of a scale, chords, progression or chord changes drill now has a hand, `L` or `R`, and a drill without a `left` setting is all right hand. A scale drill takes `left: 'together'` (the same scale an octave lower) or `left: 'alone'`, and a chord drill takes `left: 'roots'` or `left: { pedal: 'C' }`, always below the chords. Chord changes accept slash chords such as `C/E`, whose bass note the left hand holds. Grading gives each played note to the hand whose part is nearest its pitch at that time, adds a score for each hand in `hands`, and can grade one hand with `hand`, marking the other's events `skipped`.

### Patch Changes

- 42aaa1d: Add 19 scales, for 31 in all: the modes of harmonic and melodic minor, whole tone, both diminished scales, chromatic, harmonic major, double harmonic and Hungarian minor. Each scale has one of five groups and can have other names. `findScale` finds a scale by any of its names and `parseScale` reads text such as `G lydian b7`. A seven-note scale numbers its degrees 1 to 7, so Altered has a ♭4, and any scale plays in a scale drill.
- Updated dependencies [e59fab8]
- Updated dependencies [42aaa1d]
- Updated dependencies [5472b70]
- Updated dependencies [3c3648f]
- Updated dependencies [79445af]
- Updated dependencies [eb82c2e]
  - @fc/theory@0.5.0

## 0.3.0

### Minor Changes

- fbf30cc: Add Guitar: playing lessons 10 and 11. Barre chords teaches the E and A forms, major and minor, where the index finger lies and why the B string buzzes, then drills F and Bm alone and I IV V in A and in B with barres. Octaves and tremolo picking shows the octave shape with finger 1 muting the string between, drills octaves along strings 6 and 5 and a melody in octaves, then tremolo picking in sixteenths at 60 and 70. A chord change can now name the CAGED form it is held in, and a tab note can strike other strings with it, such as the top note of an octave.
- b6f920b: Add Guitar: playing lessons 12 and 13. Picking across strings plays one A minor line with alternate picking and then with economy picking, then drills string skipping in the pentatonic position and arpeggios through held Em and C chords. Fingerpicking patterns teaches p, i, m and a, the thumb on strings 6 to 4 and one finger for each of strings 3 to 1, then drills p i m a on Em, an up-and-back pattern from Em to G and an alternating thumb from C to Am. A tab note can now name the picking-hand finger that plucks it, which the tab strip writes as its letter over the note and reads out in its text description.
- db39317: Add Guitar: playing lessons 14 and 15, which end the playing track. Natural harmonics tables the nodes of a string (the fret, how many parts it rings in and the pitch above the open string), says they are the same harmonics a violinist plays, and drills frets 12, 7 and 5 on every string and a melody in harmonics. Artificial harmonics teaches touch, pinch and tapped harmonics, and drills G and C barre shapes as touch harmonics and a pinch on one held note. A tab drill note can now be a natural, artificial or pinch harmonic: it sounds and is graded at the pitch it rings, the player draws it as a diamond on the fretboard and plays it as a harmonic, and the tab strip writes "P.H." over a pinch harmonic. A lesson can show a small table, and its fretboard figures can mark harmonics.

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
