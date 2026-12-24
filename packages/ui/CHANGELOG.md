# @fc/ui

## 0.13.0

### Minor Changes

- 6f03159: Show FM-1 in the navigation of every site.

## 0.12.0

### Minor Changes

- 42ee1ec: `Segmented` can turn off single items, say why in a hint, and put its label above the items.
- 21c9c30: Share one row of icons that opens each site's name on hover, and lists the sites on a phone.
- 457adb8: `Dialog` can be `wide`, for steps or a picture.

### Patch Changes

- 5592c5a: `Dialog`, `Drawer` and `Sheet` break a long word in their title, such as the name of a file.
- ca37276: Let `SiteNav` hold a site that is not released, which only that site's own row shows.

## 0.11.0

### Minor Changes

- b0d955a: Add the `.fc-paper` colors for printing on white, piano key color tokens, and Noto Music for ♯ ♭ ♮. Concept pages print on paper without the header, footer, instrument switch or drills.

### Patch Changes

- fdb1f84: Generate four card decks: triad and seventh chord spellings with a keyboard and Play, the chord on each degree of the major keys, and the note at a dot on the guitar neck. A fretboard that asks for the note leaves out its string names and the notes a screen reader hears.
- Updated dependencies [221bce0]
  - @fc/theory@0.7.0

## 0.10.0

### Minor Changes

- d48fc1c: Two-hand keys drills show four octaves, mark each note L or R, let you practice one hand while the app plays the other, score each hand and can show the grand staff.

### Patch Changes

- Updated dependencies [f9fb609]
  - @fc/theory@0.6.0

## 0.9.0

### Minor Changes

- e88ba9e: Add a circle of fifths figure to concept text. `@fc/ui` gains `CircleOfFifths`, which draws the twelve major keys on the outside, their relative minors inside and the number of sharps or flats in the middle. One key can be picked out: it is filled, outlined and pointed at, its two neighbors get a dot as the closest keys, and a panel beside the circle names the key, its sharps or flats, its relative minor and its closest keys. As a figure it is a still picture that reads out the same facts. With `interactive` a key can be picked by a tap, or with the arrow keys and Enter, and each key reads out its name and its sharps or flats.
- 48a8a2c: Add a page for each concept at `/concepts/<id>`, with its other names, tags, the idea, an instrument switch over its keys, guitar or pad part, its drills, "Builds on", "Leads to" and sources. The switch remembers the instrument for every concept page, and a link can pick one with `?on=guitar`. The lesson pages are gone, the Lessons page lists concepts by topic, and drills, saved drills and chord lookups link to concepts. `Segmented` in `@fc/ui` is now a radio group that arrow keys move through.
- 9fe5038: Add a keyboard figure and an example block to lesson text. The keyboard figure draws a stretch of keys with notes marked and named, the root in a square and every other note in a circle, and reads out its description and the marked notes. The example block has a Play button that plays its notes, chords or rhythm on the piano on keys and pad pages and on a plucked guitar on guitar pages, and turns into Stop while it plays. The major scale lesson gets one of each. `PianoKeys` gains the `root` and `tone` marks.
- a135e7a: Add a rhythm figure to lesson text. It draws bars as a grid of steps with the count under each, such as "1 e and a" for sixteenths and "1 trip let" for triplets, in 4/4, 3/4, 5/4, 6/8 or 7/8, with the beats grouped to match, such as 3+2 in 5/4. Hits are marked, and an accented hit is a filled square under an accent mark. It can also show the note values from a whole note to a sixteenth, with rests, dots and ties, each with its name and length in beats, and it reads out each bar's hits as counts. A bar too wide for the screen splits over two rows on a beat. The feeling the grid lesson gets a tresillo figure. `BeatGrid` gains a `counts` prop and marks accented hits.
- 79445af: Rhythm drills can be in 3/4, 6/8, 5/4 and 7/8 as well as 4/4, in eighth-note or quarter-note triplets, and as polyrhythms. A rhythm in `@fc/theory` takes a `meter`, a `split` (steps in each counted beat, replacing `stepsPerBar`) and `groups`, such as 3+2 in 5/4, and a polyrhythm writes the left hand's pattern in `left`. `rhythmMeter` and `METERS` give a rhythm's beats, steps and groups. Thirteen rhythms are added: waltz and eighths in 3/4, two in 6/8, 5/4 in 3+2 and 2+3, 7/8 in 2+2+3 and 3+2+2, eighth and quarter triplets, a shuffle, 3 against 2 and 4 against 3. A drill now has `meter`, `beatsPerBar` and `groups`, and `groupStarts` finds where each group begins; its beats are the counted beats, eighth notes in x/8, and `foot` lists beats rather than sixteenths, two in a bar of 6/8. Grading needs two hits where both hands play together. The click accents the first beat of each later group with the new `accent` click option, the count-in is one bar of the drill's meter, `BeatGrid` takes `groups` and sets each group apart with a line, and the pad view shows a polyrhythm's hands on rows marked L and R.
- a014849: Add a staff figure to lesson and concept text. `@fc/ui` gains `Staff`, which draws whole notes and chords on a treble clef, a bass clef or a grand staff joined by a brace, with a key signature of up to seven sharps or flats, ledger lines, accidentals against the key and optional names under the notes. On a grand staff middle C sits on its ledger line below the treble staff. It reads out the clef, the key signature and each note. The treble staff above guitar tab is unchanged.

### Patch Changes

- 491b5d8: Draw the treble and bass clefs with the G clef and F clef from the Game Icons set, on the staff figure and on the treble staff above guitar tab.
- Updated dependencies [e59fab8]
- Updated dependencies [42aaa1d]
- Updated dependencies [5472b70]
- Updated dependencies [3c3648f]
- Updated dependencies [79445af]
- Updated dependencies [eb82c2e]
  - @fc/theory@0.5.0

## 0.8.0

### Minor Changes

- c177108: Add Guitar: concepts lessons 5 to 7. Five shapes of one chord brackets C major's C, A, G, E and D forms on one neck and names the notes each pair of neighbors shares, then holds C and Am in every form. Five positions of the pentatonic draws A minor pentatonic in its five positions, each on its form of Am, and how two positions join. Major scale positions draws G major in five positions on the forms of G, drilled in steps and in thirds. The fretboard can now draw labeled brackets under the neck (`spans`), and a lesson's fretboard figure passes them through.
- 0b30949: Add Guitar: concepts lessons 8 and 9. The minor scale and the relative minor draws A natural minor at fret 5 as the minor pentatonic with B and F added, then shows the same position as C major and pairs every A minor position with its C major one. The seven chords of a key, up the neck places I to vii° as E and A form barre chords, with I on string 6 in G and on string 5 in C, and drills both keys up the scale and G around the circle. The fretboard gains an `added` dot role, drawn as a triangle, for notes one scale adds to another.
- b6f920b: Add Guitar: playing lessons 12 and 13. Picking across strings plays one A minor line with alternate picking and then with economy picking, then drills string skipping in the pentatonic position and arpeggios through held Em and C chords. Fingerpicking patterns teaches p, i, m and a, the thumb on strings 6 to 4 and one finger for each of strings 3 to 1, then drills p i m a on Em, an up-and-back pattern from Em to G and an alternating thumb from C to Am. A tab note can now name the picking-hand finger that plucks it, which the tab strip writes as its letter over the note and reads out in its text description.
- db39317: Add Guitar: playing lessons 14 and 15, which end the playing track. Natural harmonics tables the nodes of a string (the fret, how many parts it rings in and the pitch above the open string), says they are the same harmonics a violinist plays, and drills frets 12, 7 and 5 on every string and a melody in harmonics. Artificial harmonics teaches touch, pinch and tapped harmonics, and drills G and C barre shapes as touch harmonics and a pinch on one held note. A tab drill note can now be a natural, artificial or pinch harmonic: it sounds and is graded at the pitch it rings, the player draws it as a diamond on the fretboard and plays it as a harmonic, and the tab strip writes "P.H." over a pinch harmonic. A lesson can show a small table, and its fretboard figures can mark harmonics.

## 0.7.0

### Minor Changes

- 4f5d5fb: Add a find the note drill. In `@fc/drills`, `{ type: 'find', find }` asks one note a bar, either a note on a string or an interval up from a starting place, to be played on beat 3, and leaves out sharp and flat answers unless `accidentals` is set. `Fretboard` in `@fc/ui` takes `dim` to draw some strings faint. The practice player shows the question on beat 1 and the place on beat 3, dims the strings the note is not on, and announces both to screen readers. Its Find the note panel saves two switches: show the place on beat 3 (off, it shows once the bar is over) and sharps and flats.
- baa6842: Add `Fretboard`, a guitar neck drawn from the player's side: the highest string on top and the nut on the left, or mirrored for a left-handed player. It takes any tuning and string count and a range of frets, and draws fret markers, fret numbers, string names and dots with a role (next note, root, chord note, in the scale, faded) and a label. A root dot is a square. The board takes one tab stop, moves between places with the arrow keys, Home and End, says each place, such as "String 3, fret 5, C", and describes all its dots in text. Adds the `--fc-blue-light` token.
- 70d67b5: Add guitar harmonics. `@fc/theory` lists the nodes a player touches (just behind 4, then 5, 7, just behind 9, 12, 19 and 24), and `harmonicNote` gives the pitch a natural or artificial harmonic sounds. `playGuitar` and `playStrum` in `@fc/audio` take `harmonic: true` for a purer tone. In `@fc/ui`, `Fretboard` draws a harmonic as a diamond on the fret wire, and `TabStrip` draws a diamond around the fret number, with the touched fret above an artificial harmonic. Both say what each harmonic sounds, and an artificial one names its fretted note and touched fret.
- bc8f55d: Technique marks in tab. A tab drill note can carry a hammer-on, pull-off, slide, bend (a half or whole step), vibrato or palm mute, and a slur with no second note after it on the same string throws when the drill is built. The tab strip draws each mark and reads it in its text description, such as "hammer-on to fret 7" or "bend a whole step to E". `playGuitar` takes `pitches` that the string moves to without a new pluck, and "Play it for me" plays tab drills on the plucked string, with slurs, bends that reach their pitch and palm mutes that stop short.
- 3b7220b: Add `TabStrip`, which draws guitar tab with stroke marks, optional note names and the current note.
- 95d85ea: Add a treble staff to `TabStrip`, switched on with `staff`. It draws the same notes as the tab, an octave above where they sound, with the current note marked on both.

### Patch Changes

- e41e63e: Add a plucked guitar string voice, made with no samples. `playGuitar` plucks one string at any pitch from the low D of drop D to fret 24 on the high E string, rings it out or damps it after a duration, and plays a short dark thud when muted. `playStrum` strums a chord down or up with a few milliseconds between strings and damps every string together. The Voices story in `@fc/ui` plays a note, a down strum, an up strum and a muted strum.
- Updated dependencies [e6bff91]
- Updated dependencies [74b550e]
- Updated dependencies [fa04719]
- Updated dependencies [70d67b5]
- Updated dependencies [a2afe7d]
- Updated dependencies [5411179]
- Updated dependencies [09543d6]
  - @fc/theory@0.4.0

## 0.6.1

### Patch Changes

- 636fb99: On a phone, the Stepwise grid's columns share the full width instead of stopping at 44 px, so the grid lines up with the buttons below it, and each note name sits at the middle of its row.

## 0.6.0

### Minor Changes

- 18a6fc0: Add `Lattice`, the Tonnetz drawn as notes and chord triangles. Each triangle is a button named by its chord. The lattice shows the key, the path, the chord sounding now and suggested chords, takes one tab stop, moves to a neighbor with the arrow keys, picks with Enter, and announces each move in one live region. `@fc/theory` is now a dependency of `@fc/ui`, and Storybook runs the accessibility addon.
- abd44b4: Add `StepGrid`: a grid of steps by rows with on, off, cursor and playhead states, one tab stop with arrow keys, Space to toggle and Enter to hear a step, an announcement for each move, drag to paint, and a cell size prop.
- b1b1e66: Add `Segmented` (joined buttons for one choice of a few), `Notice` (an info, warning or error strip with an icon and actions) and `Toolbar` (a phone's bottom bar of large buttons), and a `--fc-yellow` token. `StepGrid` gains `first` to number one page of a longer loop, `gap`, and `labels="inside"`, which writes the note names in the first column and lets columns narrow to fit a phone.

### Patch Changes

- Updated dependencies [ec689a0]
  - @fc/theory@0.3.0

## 0.5.0

### Minor Changes

- baf2167: Add chord shapes and chord diagrams for strings. `@fc/theory` gives a guitar or ukulele shape for any chord, with fingers and barres: familiar open chords first, then movable forms on guitar, and a solver for the ukulele and other tunings. `@fc/ui` has a `ChordDiagram` component that draws one.

## 0.4.1

### Patch Changes

- 816c32c: Add motion. Pages slide forward into a lesson or a drill and back out again, with the header holding still. Buttons, cards, pads and piano keys answer a press, and grades settle in as they land. People who ask for reduced motion get none of it.
- 55007cd: Pad drills open as play-along: the pattern plays, nothing is graded, and the take is saved when it ends, so a drill played on a real pad comes back on its due day. Turn Grade on to tap the pads instead. The letters on the beat grid and the pads now sit in the middle.

## 0.4.0

### Minor Changes

- 857dac3: Beat practice: add three warm-ups and eleven PAS rudiments with accents and grace notes to `@fc/theory`, build them in `@fc/drills` (triplet grids and two-bar patterns), and add `BeatGrid` and `DrumPads` to `@fc/ui`.
- 338f053: Add `PianoKeys`: a piano keyboard for any range, with marks, labels, and press and release events.

## 0.3.0

### Minor Changes

- 13dc743: Add the primitives built on Bits UI: `Slider`, `Select`, `Tabs`, `Tooltip` and `Popover`, and the overlay family `Dialog`, `Drawer` (modal or docked, left or right) and `Sheet` (rises from the bottom, drag to close).
- f7ef87d: Add the first primitives: `Button`, `IconButton`, `Toggle`, `TextField` and `Panel`. Controls are 28px high with 2px corners, set by new control-size tokens and smaller radii. The homepage link rows take the 2px corners.
- 76adae4: Move the favicon into `@fc/ui` so every app shares one copy.

### Patch Changes

- 9b9403a: Add Storybook, with stories for the ring mark, the watermark and the tokens.

## 0.2.0

### Minor Changes

- 9dd1719: Add the UI foundation: spacing, radius, type and full Oxocarbon tokens, `base.css`, and a shared icons-only UnoCSS preset in `@fc/config` (Bootstrap, Remix and Arcticons). The homepage moves onto them with no visual change.

## 0.1.0

### Minor Changes

- e073fb3: Add the landing page: the ring mark, the name and links to TikTok, YouTube, Instagram, Bandcamp and GitHub, with a load sequence and hover motion. The UI package gains the `RingMark` component, the Geist fonts, Oxocarbon tokens and shared motion tokens.
