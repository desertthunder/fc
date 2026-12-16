# @fc/practice

## 0.9.0

### Minor Changes

- 9e94c10: Add Guitar: concepts lessons 1 and 2. Chords in a key on guitar names I, IV, V and vi in G and in C, links to the keys lesson Chords in a key for why each is major or minor, and plays F on its top four strings until the barre lesson. Intervals on the neck shows the octave, fifth, fourth and both thirds on two strings, each beside its shape across the B string, one fret higher. Its drills are find the note drills that ask for an interval from a given note. Lesson text can now link to another lesson by its id.
- bfa4a23: Add Guitar: concepts lessons 10 and 11. Triads on the top three strings draws G in its three shapes on strings 3, 2 and 1, named by the note on string 1 (root, third or fifth on top), and drills I IV V I and I V vi IV in G, each chord in the shape closest to the one before. Thirds and sixths along a string pair plays G major in thirds on strings 2 and 1, which run major, minor, minor, major, major, minor, minor like the chords of the key, then in sixths on strings 3 and 1.
- d72f60d: Add Guitar: concepts lessons 3 and 4. Notes on the neck draws the natural notes on strings 6 and 5 and the octave shapes that carry them to the other strings, with find the note drills on one string, then by octave shape. How a chord is built labels every note of the open chords as root, third or fifth, shows that E to Em and A to Am move only the third by one fret, and picks each open chord from its root.
- c177108: Add Guitar: concepts lessons 5 to 7. Five shapes of one chord brackets C major's C, A, G, E and D forms on one neck and names the notes each pair of neighbors shares, then holds C and Am in every form. Five positions of the pentatonic draws A minor pentatonic in its five positions, each on its form of Am, and how two positions join. Major scale positions draws G major in five positions on the forms of G, drilled in steps and in thirds. The fretboard can now draw labeled brackets under the neck (`spans`), and a lesson's fretboard figure passes them through.
- 0b30949: Add Guitar: concepts lessons 8 and 9. The minor scale and the relative minor draws A natural minor at fret 5 as the minor pentatonic with B and F added, then shows the same position as C major and pairs every A minor position with its C major one. The seven chords of a key, up the neck places I to vii° as E and A form barre chords, with I on string 6 in G and on string 5 in C, and drills both keys up the scale and G around the circle. The fretboard gains an `added` dot role, drawn as a triangle, for notes one scale adds to another.
- fbf30cc: Add Guitar: playing lessons 10 and 11. Barre chords teaches the E and A forms, major and minor, where the index finger lies and why the B string buzzes, then drills F and Bm alone and I IV V in A and in B with barres. Octaves and tremolo picking shows the octave shape with finger 1 muting the string between, drills octaves along strings 6 and 5 and a melody in octaves, then tremolo picking in sixteenths at 60 and 70. A chord change can now name the CAGED form it is held in, and a tab note can strike other strings with it, such as the top note of an octave.
- b6f920b: Add Guitar: playing lessons 12 and 13. Picking across strings plays one A minor line with alternate picking and then with economy picking, then drills string skipping in the pentatonic position and arpeggios through held Em and C chords. Fingerpicking patterns teaches p, i, m and a, the thumb on strings 6 to 4 and one finger for each of strings 3 to 1, then drills p i m a on Em, an up-and-back pattern from Em to G and an alternating thumb from C to Am. A tab note can now name the picking-hand finger that plucks it, which the tab strip writes as its letter over the note and reads out in its text description.
- db39317: Add Guitar: playing lessons 14 and 15, which end the playing track. Natural harmonics tables the nodes of a string (the fret, how many parts it rings in and the pitch above the open string), says they are the same harmonics a violinist plays, and drills frets 12, 7 and 5 on every string and a melody in harmonics. Artificial harmonics teaches touch, pinch and tapped harmonics, and drills G and C barre shapes as touch harmonics and a pinch on one held note. A tab drill note can now be a natural, artificial or pinch harmonic: it sounds and is graded at the pitch it rings, the player draws it as a diamond on the fretboard and plays it as a harmonic, and the tab strip writes "P.H." over a pinch harmonic. A lesson can show a small table, and its fretboard figures can mark harmonics.
- 87f949c: Add Guitar: playing lessons 7 to 9. Minor pentatonic, first position teaches A minor pentatonic at fret 5 on a fretboard figure with the roots marked, played up and down, in threes and in pairs of strings. Hammer-ons, pull-offs and slides teaches each one on a single string, then pull-offs and hammer-ons through the position. Bends and vibrato plays each bend's target fretted first, then the half-step or whole-step bend up to it, then held notes with vibrato. Each lesson ends on its first drill again at 80 bpm.
- d29db96: The home page always shows About, also for someone with saved progress, instead of sending them to Today. The About links in the header and footer go to `/`, and old `/?about` links still open it.

### Patch Changes

- Updated dependencies [c177108]
- Updated dependencies [0b30949]
- Updated dependencies [fbf30cc]
- Updated dependencies [b6f920b]
- Updated dependencies [db39317]
  - @fc/ui@0.8.0
  - @fc/drills@0.3.0

## 0.8.0

### Minor Changes

- e4439d1: Adds the Chords page under a new Reference section: every chord type in all twelve roots, with its notes, every shape on the neck, a fretboard, piano keys, the keys it belongs to and the lessons that play it.
- 74b550e: Add drop D. `TUNINGS.dropD` tunes the sixth string to D, and `chordShape` takes a tuning: in drop D a power chord is one finger across strings 6, 5 and 4, and other chords keep their notes. A drill's settings can name a tuning, which `drillTuning` reads, and the practice player shows a drop D drill's tuning, retuning step and lowered string on the tab, the fretboard and the Guitar panel.
- 4f5d5fb: Add a find the note drill. In `@fc/drills`, `{ type: 'find', find }` asks one note a bar, either a note on a string or an interval up from a starting place, to be played on beat 3, and leaves out sharp and flat answers unless `accidentals` is set. `Fretboard` in `@fc/ui` takes `dim` to draw some strings faint. The practice player shows the question on beat 1 and the place on beat 3, dims the strings the note is not on, and announces both to screen readers. Its Find the note panel saves two switches: show the place on beat 3 (off, it shows once the bar is over) and sharps and flats.
- f2fcb5d: Show chord drills on guitar: a chord diagram for each bar with its name and roman numeral, the bar being played marked, and a strum row under the diagrams that marks the step being played. "Play it for me" strums each chord on its pattern, or down on each beat when the drill has none.
- 33a2d4d: Add the first two Guitar: playing lessons. The neck and the open strings covers string names and numbers, frets, tuning, chord diagrams and tab. Picking: down and up covers holding the pick, downstrokes, alternate picking and crossing strings. Every drill is a play-along tab drill that starts at 60 bpm, and each lesson ends on its first drill again at 80 bpm.
- eaa167f: Add Guitar: playing lessons 3 and 4. First chords teaches Em, Am, E, A, D, G and C with a diagram of each, and names the finger that stays put or slides in each change. Strumming teaches the down-up swing and three patterns: down on the beat, down down up, and the eight-step pattern. Every drill is a play-along chord changes drill that starts at 60 bpm with one chord per bar, and each lesson ends on its first drill again at 80 bpm.
- 6ab384e: Add Guitar: playing lessons 5 and 6. Sixteenth strums and muted strums teaches the swing at twice the speed and the muted strum, with sixteenths on one chord, muted on 2 and 4, and both with chord changes. Power chords, palm muting and drop D teaches the root-and-fifth shape on strings 6 and 5, i VI VII in E minor, palm-muted eighths marked P.M., and the one-finger power chord in drop D, with how to retune string 6 and how to get back to standard. Each lesson ends on its first drill again at 80 bpm.
- 7f7e99d: Add the Guitar: playing and Guitar: concepts tracks to the Lessons page. A track with no lessons yet is hidden, a concepts lesson can link the playing lesson it needs, and the track and lesson counts in the page copy are computed.
- 9bbc76f: Lesson sections can hold figures between their paragraphs: chord diagrams with an optional note beside them, a stretch of fretboard, or a line of tab. Each figure has a caption and a text description, and fits a phone screen.
- 4c8c015: Show guitar drills in the player: tab with the fretboard under it, a scale drill's whole position, a Guitar panel with saved left-handed, note-name and stroke-mark switches, and "Play it for me" on the plucked guitar voice. Guitar takes are saved without a grade.
- 95d85ea: Save a "Treble staff above the tab" setting, off at first, and add the switch for it.
- 9a26581: Adds the Progressions page under Reference: six common progressions in any major or minor key, a chord diagram per bar in open, barre or top-three-string shapes, a strum pattern and a tempo to loop it at, and the seven chords of the key with the ones in use marked. Chords and Progressions now link to each other.
- be25a7e: Add sixteenth-note strums and muted strums. A strum pattern can have sixteen steps a bar, and a step can be a muted strum as well as down, up or a miss. New patterns: `mutedTwoAndFour`, `sixteenths` and `sixteenthsMuted`. The strum row draws sixteen steps grouped by beat and counted "1 e & a", and a muted strum as a cross. "Play it for me" plays a muted strum as a short click of every string.

### Patch Changes

- e6bff91: A chord changes drill: a written list of chords such as `Em` and `Am`, each for one or more bars, played as guitar chord shapes. Chord changes and progression drills take a strum pattern of eight steps a bar, and each chord's event lists its down strokes, up strokes and misses. `@fc/theory` gains `parseChordSymbol`.
- a28d90e: A tab drill: notes written by string, fret, length and pick stroke for a guitar or ukulele, played one after another. Each note sounds the pitch at its string and fret, and a note off the neck or on a string the instrument lacks throws when the drill is built. `isChordDrill` says which drills are graded a chord at a time.
- bc8f55d: Technique marks in tab. A tab drill note can carry a hammer-on, pull-off, slide, bend (a half or whole step), vibrato or palm mute, and a slur with no second note after it on the same string throws when the drill is built. The tab strip draws each mark and reads it in its text description, such as "hammer-on to fret 7" or "bend a whole step to E". `playGuitar` takes `pitches` that the string moves to without a new pluck, and "Play it for me" plays tab drills on the plucked string, with slurs, bends that reach their pitch and palm mutes that stop short.
- 09543d6: Add the twelve-bar blues progression (I7, IV7 and V7) with a shuffle strum that swings the off-beats. A swung drill swings its metronome and its guide together, and the guitar chord view lays the twelve bars out in rows of four.
- Updated dependencies [e6bff91]
- Updated dependencies [74b550e]
- Updated dependencies [4f5d5fb]
- Updated dependencies [baa6842]
- Updated dependencies [fa04719]
- Updated dependencies [70d67b5]
- Updated dependencies [a2afe7d]
- Updated dependencies [e41e63e]
- Updated dependencies [be25a7e]
- Updated dependencies [5411179]
- Updated dependencies [a28d90e]
- Updated dependencies [bc8f55d]
- Updated dependencies [09543d6]
- Updated dependencies [3b7220b]
- Updated dependencies [95d85ea]
  - @fc/theory@0.4.0
  - @fc/drills@0.2.0
  - @fc/ui@0.7.0
  - @fc/audio@0.5.0

## 0.7.4

### Patch Changes

- e11d8a9: The header link to functionalcomposer.dev on the practice, Stepwise and Tonnetz sites now reads "home".
- dbfa691: Plainer copy. The home page lists Stepwise as "Step sequencer" and Tonnetz as "Geometric chord progression map", drops the line beside Credits, and its credits page ends with a "Back home" link. The Stepwise, Tonnetz and practice credits copy says what it means in fewer words.

## 0.7.3

### Patch Changes

- Updated dependencies [636fb99]
  - @fc/ui@0.6.1

## 0.7.2

### Patch Changes

- Updated dependencies [41929ed]
- Updated dependencies [18a6fc0]
- Updated dependencies [abd44b4]
- Updated dependencies [44aebb9]
- Updated dependencies [b1b1e66]
- Updated dependencies [47e5da0]
- Updated dependencies [ec689a0]
  - @fc/audio@0.4.0
  - @fc/ui@0.6.0
  - @fc/theory@0.3.0
  - @fc/drills@0.1.2

## 0.7.1

### Patch Changes

- 4550f75: Change the pad sounds to a drum kit: a snare for the left hand, a tom for the right and a kick for the foot, from the Web Audio Samples kits. They replace the tuned woodblocks, which rang too long.

## 0.7.0

### Minor Changes

- bfab82a: Add share images. A link to functionalcomposer.dev or to practice now shows a picture, a title and a line of description when it is shared. The homepage's description is now about the music and who makes it.

## 0.6.0

### Minor Changes

- a4f96a5: Add a way to send feedback. Every practice page has the feedback address in its footer, and the email it opens already names the page and drill. The homepage lists the address with the other links.
- a4f96a5: Practice has a proper site footer on every page: what the site is, the sections, credits, the source and where to send feedback. The homepage gains a Credits page at /credits, rendered from the repository's CREDITS.md, and links to it.
- a10c8f3: Pad drills play recorded percussion: a woodblock for each hand and a kick drum for the foot, from the OLPC Berklee Sound Library in the Tone.js audio files. `@fc/audio` can load named one-shot sounds with `loadSounds` and play them from their attack with `sound`.

### Patch Changes

- Updated dependencies [baf2167]
- Updated dependencies [a10c8f3]
  - @fc/theory@0.2.0
  - @fc/ui@0.5.0
  - @fc/audio@0.3.0
  - @fc/drills@0.1.1

## 0.5.0

### Minor Changes

- 816c32c: Add motion. Pages slide forward into a lesson or a drill and back out again, with the header holding still. Buttons, cards, pads and piano keys answer a press, and grades settle in as they land. People who ask for reduced motion get none of it.

### Patch Changes

- 55007cd: Pad drills open as play-along: the pattern plays, nothing is graded, and the take is saved when it ends, so a drill played on a real pad comes back on its due day. Turn Grade on to tap the pads instead. The letters on the beat grid and the pads now sit in the middle.
- Updated dependencies [816c32c]
- Updated dependencies [55007cd]
  - @fc/ui@0.4.1

## 0.4.0

### Minor Changes

- 9a9231e: Keys drills now play a recorded piano: the Salamander Grand Piano by Alexander Holm, from the Tone.js audio files. A new Credits page names every recording, its author and its licence, and each page links to it. `@fc/audio` can load recorded notes for the keys voice with `loadSamples`.

### Patch Changes

- Updated dependencies [9a9231e]
  - @fc/audio@0.2.0

## 0.3.0

### Minor Changes

- 5bf100f: Add the drill player. Start a drill, play along on a MIDI keyboard, the computer keyboard or the on-screen keys and pads, and get a grade with timing for every note. Takes are saved and move the drill's next due day. `createNoteInput` takes a `tap` option to leave the space bar alone.
- 45071fc: Split the lessons into two tracks, Keys and Drums and rhythm, taken at your own pace. Weeks are gone, Today groups what is due by track, and saved progress from the earlier version still loads.

### Patch Changes

- Updated dependencies [5bf100f]
  - @fc/input@0.2.0

## 0.2.0

### Minor Changes

- 49d9a30: Add the practice landing page with a piano that plays, and extend the computer-key range up to the E an octave and a third above the base note.
- 18cc79e: Add the Today, Lessons and lesson pages, with scheduling, progress, export and import. The drill player is a placeholder until the next change.

### Patch Changes

- 85152ad: Add `@fc/audio` (clock maths, metronome click, tones and hits on one shared Web Audio output) and drill playback in the practice app.
- 3eb8aa5: Add the lesson format and the first course: thirteen lessons with cited sources and 57 drills, covering every scale, pattern, progression and pad rhythm.
- 669d20d: Add the local schedule and progress: course weeks, takes, due drills, lesson progress, and save, export and import.
- Updated dependencies [85152ad]
- Updated dependencies [19cd1e5]
- Updated dependencies [fae4cce]
- Updated dependencies [49d9a30]
- Updated dependencies [857dac3]
- Updated dependencies [338f053]
- Updated dependencies [78e4f3e]
  - @fc/audio@0.1.0
  - @fc/drills@0.1.0
  - @fc/input@0.1.0
  - @fc/theory@0.1.0
  - @fc/ui@0.4.0

## 0.1.0

### Minor Changes

- 76adae4: Add the practice app with a placeholder page, ready to deploy to practice.functionalcomposer.dev.

### Patch Changes

- Updated dependencies [13dc743]
- Updated dependencies [f7ef87d]
- Updated dependencies [76adae4]
- Updated dependencies [9b9403a]
  - @fc/ui@0.3.0
