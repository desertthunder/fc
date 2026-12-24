# @fc/practice

## 0.15.2

### Patch Changes

- bf1dd95: Say "Your data lives in your browser" where the site tells you where your data is saved. In the LSDj window, all buttons are one height.
- Updated dependencies [7678893]
  - @fc/input@0.4.0

## 0.15.1

### Patch Changes

- Updated dependencies [6f03159]
  - @fc/ui@0.13.0

## 0.15.0

### Minor Changes

- 5d0951c: Add a guitar tuner to the practice player. Tune, in the Guitar panel, opens it. It listens to a microphone or a guitar-to-USB cable and shows how flat or sharp each string is, in standard tuning and drop D.
- 21c9c30: Share one row of icons that opens each site's name on hover, and lists the sites on a phone.

### Patch Changes

- Updated dependencies [7884f95]
- Updated dependencies [5d0951c]
- Updated dependencies [5592c5a]
- Updated dependencies [457adb8]
- Updated dependencies [42ee1ec]
- Updated dependencies [ca37276]
- Updated dependencies [21c9c30]
- Updated dependencies [457adb8]
  - @fc/input@0.3.0
  - @fc/audio@0.8.0
  - @fc/ui@0.12.0

## 0.14.0

### Minor Changes

- 981290d: Read articles from Markdown files, so adding a file to `concepts/articles` adds a page.
- 981290d: Add Learning a piece quickly to the Library, under a new Practicing topic, with the studies it draws on.

### Patch Changes

- Updated dependencies [64386be]
  - @fc/audio@0.7.0
  - @fc/ui@0.11.0

## 0.13.1

### Patch Changes

- ab7dee7: The Functional Music Theory book no longer prints a Sources list after each concept. The end Sources list is numbered through the book, and each citation number in a concept's text is that source's number there, linked to it.

  The foot of each book page now reads "Functional Music Theory" on the left and the page number alone on the right, and concept PDFs show the page number alone too.

- c944348: Trim the home page copy: drop the "free, with nothing to install and no account" line and the same claim in the meta description, shorten the drill caption to "A drill", and open How it works with "The best way to use this site".

## 0.13.0

### Minor Changes

- 397642c: The Functional Music Theory book ends with a Sources section that lists each cited source once, by publisher, with links to the pages that cite it. The cover shows the functional composer mark, "by Owais Jamil" and functionalcomposer.dev, and the foot of every page names the author and the site. Page numbers in the contents link to their pages.
- f356414: Group the header into Reference (Chords, Progressions, Scales) and Cards (Flash cards, Oblique), each with a menu and a tab row on its pages.

### Patch Changes

- b6dc57e: Plainer copy on the About page and in Chords in a key, and "License" on Credits.

## 0.12.1

### Patch Changes

- 58849d1: Link the Functional Music Theory PDF from both home pages: a "Printable notes (PDF)" button on the practice home, and a "Printable notes" row under Apps on functionalcomposer.dev.
- 653cbc9: Show the text of an Oblique card in Firefox once it turns over.
- 39b3e3e: Show the text when an Oblique card flips.

## 0.12.0

### Minor Changes

- 5e917a3: Write 85 flash cards for the 23 Rhythm, Notes and intervals, and Scales concepts, and add `textCard` for a card with one line of text on each side.
- 301068e: Add the flash card model: a `cards` field on concepts, generated decks, `allCards`, `conceptCards`, card checks and `CardFace`, which draws one side of a card.
- e3d7577: Record card reviews in practice data version 4 and track each card's memory with FSRS: Known, Learning and New counts, and weakest-first sessions with at most 10 new cards. Export and Import carry the reviews.
- acf924e: Add the card session at `/cards/session`: each card's front, Show answer, then Missed it or Got it, with missed cards coming back once, and an end view with the score, missed cards and Another 20.
- b3dfaad: Add the Cards page: pick topics and a session size, see Known, Learning and New for each topic, and start a session. The header links to it and search finds it.
- fdb1f84: Generate four card decks: triad and seventh chord spellings with a keyboard and Play, the chord on each degree of the major keys, and the note at a dot on the guitar neck. A fretboard that asks for the note leaves out its string names and the notes a screen reader hears.
- 30837f0: Write 79 flash cards for the 22 Chords and Harmony concepts.
- 4134809: Show a Cards row on concept pages that have cards: how many are known, such as "3 of 4 known", a progress bar and Study these cards, which starts a session on that concept's cards.
- 737e988: Add `pnpm --filter practice export:concepts <out file>`, which writes every concept to one JSON file for the book
- 2ac784c: Build a PDF of each concept at `/pdf/<id>.pdf` from its print page, and add a PDF button to the concept page that downloads it. The build fails when a figure does not fit the printed column or a page, or a PDF embeds a font the site does not ship.
- f0ba3cc: Write 50 flash cards for the 13 Melody, Form and Reading concepts.
- 221bce0: Add five generated card decks: intervals, key signatures, major keys by sharps and flats, major and natural minor scales, and notes on the treble and bass staves. `@fc/theory` gains letter-based spelling: `noteAbove`, `spellScale`, `majorKeyOf`, `relativeMinor`, `readNote`, `namePitchClass` and `nameOnLetter`.
- f4c6593: Add an Oblique page that deals Brian Eno and Peter Schmidt's Oblique Strategies cards, one at a time, with every card coming up before any repeats.
- b0d955a: Add the `.fc-paper` colors for printing on white, piano key color tokens, and Noto Music for ♯ ♭ ♮. Concept pages print on paper without the header, footer, instrument switch or drills.
- 404c0a9: Print every concept as one book, Functional Music Theory, at `/pdf/functional-music-theory.pdf`: a cover, a contents page with the page each tag and concept starts on, and bookmarks for each. The Library has a button that downloads it.
- d1a59b8: The print page draws one figure alone with `?figure=<n>`, at a `width` in CSS pixels, on a `dark` or `paper` `theme`, with an optional `keyHeight` for keyboards
- 8bd98ac: Add a print page for each concept at `/print/<id>`: every instrument part on US Letter paper, figures kept whole, examples written out as notes, and drills, links and sources as plain lists. Examples on a concept page now print their notes instead of an empty box.

### Patch Changes

- ea1e14f: Library rows read title first: the concept name in bold over a quieter summary, the whole row opens the concept, instruments sit in filled badges, and concepts with no drills say so in a muted color. Topics slide open and closed, and a row's underline fades in on hover.
- 2a51cba: Fix the Oblique page's browser test failing on a clean checkout.
- Updated dependencies [fdb1f84]
- Updated dependencies [221bce0]
- Updated dependencies [b0d955a]
  - @fc/ui@0.11.0
  - @fc/theory@0.7.0
  - @fc/drills@0.5.1

## 0.11.0

### Minor Changes

- f9fb609: Write Diminished and augmented chords, Sus and add chords, Extended chords and Slash chords. Guitar chord changes drills play a slash chord's bass note, and keys chord changes drills leave out the notes players drop from a ninth, an eleventh or a thirteenth.
- 8faa7d9: Add 16 ear drills to Intervals, Triads, Seventh chords, Natural minor, Modes, Scale degrees, Chords in a key and Cadences, and write Training your ear.
- 87b345f: Write four concepts: Song sections, Tension and release, Chord charts and Reading tab. Concepts with no instrument part now show under every instrument filter in the Library and in search.
- 326e62b: Write Half steps and whole steps, Key signatures, Circle of fifths and Scale degrees.
- 5b72300: Note names, Intervals, Triads and Inversions have a keys part, and Seventh chords has a guitar part.
- 5fba561: A wrong or old address shows a not-found page with a search and links to the Library and Saved.
- 311a82f: Write The staff and treble clef, Bass clef and The grand staff, and add a Staff switch to keys drills that draws each bar on a staff. A drill written to be read opens with it on.
- f2450bc: Write two scale concepts: Symmetric scales, and Modes of harmonic and melodic minor. Every scale on the Scales page now links to a written concept.
- d0f31a0: Add two-hand keys drills to the scale, reading and harmony concepts: hands together, left hand over roots or a pedal, and the left hand alone on the bass clef.
- d48fc1c: Two-hand keys drills show four octaves, mark each note L or R, let you practice one hand while the app plays the other, score each hand and can show the grand staff.

### Patch Changes

- 0d49c75: Add the Twelve-bar blues, Secondary dominants, Borrowed chords and Modulation concepts, each with figures, examples to play and three or four drills.
- bacb713: Write Tritone substitution, Pedal points and drones, and Tonnetz moves, and let concept text link to another site.
- Updated dependencies [f9fb609]
- Updated dependencies [311a82f]
- Updated dependencies [d48fc1c]
  - @fc/drills@0.5.0
  - @fc/theory@0.6.0
  - @fc/ui@0.10.0

## 0.10.0

### Minor Changes

- 8211ba3: Add the Arpeggios concept: what an arpeggio is, chord tones and landing on one when the chord changes, with two examples to play. Its guitar part marks G, C and D inside position 1 of G major and has four tab drills.
- e88ba9e: Add a circle of fifths figure to concept text. `@fc/ui` gains `CircleOfFifths`, which draws the twelve major keys on the outside, their relative minors inside and the number of sharps or flats in the middle. One key can be picked out: it is filled, outlined and pointed at, its two neighbors get a dot as the closest keys, and a panel beside the circle names the key, its sharps or flats, its relative minor and its closest keys. As a figure it is a still picture that reads out the same facts. With `interactive` a key can be picked by a tap, or with the arrow keys and Enter, and each key reads out its name and its sharps or flats.
- 48a8a2c: Add a page for each concept at `/concepts/<id>`, with its other names, tags, the idea, an instrument switch over its keys, guitar or pad part, its drills, "Builds on", "Leads to" and sources. The switch remembers the instrument for every concept page, and a link can pick one with `?on=guitar`. The lesson pages are gone, the Lessons page lists concepts by topic, and drills, saved drills and chord lookups link to concepts. `Segmented` in `@fc/ui` is now a radio group that arrow keys move through.
- 4e391a9: Play ear drills: ten questions answered with buttons or the number keys, a check or a cross for each, and the score saved as a take. Concept pages list ear drills under "By ear" for every instrument.
- e59fab8: Add six chord types: 9, maj9, m9, 11, 13 and 7sus4. `@fc/theory` gives each its intervals, its symbol and, through the new `chordTypeName`, its name, and `parseChordSymbol` reads them, such as `Dm9` and `G13`. The new `voicedIntervals` leaves out the notes players leave out: the fifth of a 9, the third of an 11, and the fifth and eleventh of a 13. `chordShapes` gives none of them a guitar shape yet, and `chordShape` now throws where there is no shape instead of returning open strings. The Chords page lists the six types, draws and plays each on keys with that voicing, and on guitar says "No guitar shape yet" and marks the roots on the neck.
- 9fe5038: Add a keyboard figure and an example block to lesson text. The keyboard figure draws a stretch of keys with notes marked and named, the root in a square and every other note in a circle, and reads out its description and the marked notes. The example block has a Play button that plays its notes, chords or rhythm on the piano on keys and pad pages and on a plucked guitar on guitar pages, and turns into Stop while it plays. The major scale lesson gets one of each. `PianoKeys` gains the `root` and `tone` marks.
- 30dbfd4: Chord changes drills play on keys with `instrument: 'keys'`: each chord voiced near middle C and led the shortest way from the one before, with a slash chord's bass note at the bottom.
- 09e6d7c: Add the Library at `/library`: every concept under its topic, with sections that collapse and stay closed, Tag and Instrument filters, and search as you type, kept in the address as `?q=`, `?tag=` and `?on=`. Every other page has a small search field in the header that lists the first six results, and `/` moves to the search field. The header now links Library, Chords, Progressions, Saved and About, with a menu under 720px. The Lessons page is gone, a concept's tags open the Library on that tag, and About describes the site as a library of concepts.
- 4a6180e: Link the lookup pages and the concepts both ways. The Chords, Progressions and Scales pages show "Read about it in" with the concept that explains what is picked, and concept text can link to a lookup page with something picked, as Seventh chords now does for three sevenths.
- 442d77c: Add four Melody concepts: Motifs and phrases, Chord tones and passing tones, Call and response, and Harmonizing a melody, each with a keyboard figure and examples to play, and three keys drills on all but Call and response. A keyboard figure can now say what each marked note is.
- 5472b70: Write the Triplets, Polyrhythm and Odd meters concepts. The rhythm figure draws a left hand above the right for two pulses at once. Add the rhythms `tripletsInTwos` and `twoAgainstThree`, and remove `fiveFourTwoThree`.
- 3c3648f: Add four Rhythm concepts: Note values and rests, Time signatures, Syncopation, and Swing and shuffle. Each has counted rhythm figures, examples with Play, three or four drills on the pad, and a strum drill on guitar for Syncopation and for Swing and shuffle. Time signatures plays its drills in 3/4 and 6/8 and says 6/8 is felt as two beats of three. `@fc/theory` gains the rhythms `halfQuarters`, `quarterEighths`, `dottedQuarter`, `offbeatAccents`, `anticipation` and `swingRide`, and `@fc/drills` gains the strum pattern `syncopated`, down, up, up, down up.
- a135e7a: Add a rhythm figure to lesson text. It draws bars as a grid of steps with the count under each, such as "1 e and a" for sixteenths and "1 trip let" for triplets, in 4/4, 3/4, 5/4, 6/8 or 7/8, with the beats grouped to match, such as 3+2 in 5/4. Hits are marked, and an accented hit is a filled square under an accent mark. It can also show the note values from a whole note to a sixteenth, with rests, dots and ties, each with its name and length in beats, and it reads out each bar's hits as counts. A bar too wide for the screen splits over two rows on a beat. The feeling the grid lesson gets a tresillo figure. `BeatGrid` gains a `counts` prop and marks accented hits.
- 79445af: Rhythm drills can be in 3/4, 6/8, 5/4 and 7/8 as well as 4/4, in eighth-note or quarter-note triplets, and as polyrhythms. A rhythm in `@fc/theory` takes a `meter`, a `split` (steps in each counted beat, replacing `stepsPerBar`) and `groups`, such as 3+2 in 5/4, and a polyrhythm writes the left hand's pattern in `left`. `rhythmMeter` and `METERS` give a rhythm's beats, steps and groups. Thirteen rhythms are added: waltz and eighths in 3/4, two in 6/8, 5/4 in 3+2 and 2+3, 7/8 in 2+2+3 and 3+2+2, eighth and quarter triplets, a shuffle, 3 against 2 and 4 against 3. A drill now has `meter`, `beatsPerBar` and `groups`, and `groupStarts` finds where each group begins; its beats are the counted beats, eighth notes in x/8, and `foot` lists beats rather than sixteenths, two in a bar of 6/8. Grading needs two hits where both hands play together. The click accents the first beat of each later group with the new `accent` click option, the count-in is one bar of the drill's meter, `BeatGrid` takes `groups` and sets each group apart with a line, and the pad view shows a polyrhythm's hands on rows marked L and R.
- 9346526: Replace the schedule with saved drills. A drill can be saved from its lesson or from the player after a take, and nothing is due any more. The new Saved page lists saved drills with their tempo, last and best scores, the last ten drills played, and export and import. Today and its address are gone, and the header and footer link to Saved. Practice data moves to version 3: each drill that was on the schedule becomes a saved drill, the earliest due day first, and an exported version 2 file still imports.
- da44b42: Add a Scales page at `/reference/scales`: pick a root and one of 31 scales in five groups to see its notes and degrees, draw it on keys and across the guitar neck, and play it up and down. The header now links Chords, Progressions and Scales directly, in place of Reference and its tab row.
- a014849: Add a staff figure to lesson and concept text. `@fc/ui` gains `Staff`, which draws whole notes and chords on a treble clef, a bass clef or a grand staff joined by a brace, with a key signature of up to seven sharps or flats, ledger lines, accidentals against the key and optional names under the notes. On a grand staff middle C sits on its ledger line below the treble staff. It reads out the clef, the key signature and each note. The treble staff above guitar tab is unchanged.

### Patch Changes

- 43f2c5f: Write the note, chord, harmony, melody, rhythm and technique concepts as concepts, with no lesson objects behind them. Chords in a key now holds its keys idea and one guitar part made from both guitar lessons, and Intervals, Note names, Triads and Inversions each split their theory into the idea and their neck text into the guitar part. The lessons folder, `compose` and the `Lesson` type are gone, and a link in the text names a concept.
- c2ac88d: Add the concept model and registry. The 39 lessons are put together into 35 concepts with tags, an idea, a part for each instrument and "Builds on" links, with no text changed. Drills are found by their whole id, and text can link to a heading as `[[concept-id#heading]]`. No page changes yet.
- b715bff: Add guitar parts to Blues scale and Modes, and the Capo and movable shapes concept. Each guitar part marks the one note that is added or changed in a position you already play, and has three play-along drills.
- f3d81c0: Add the Roman numerals, Harmonic function, Cadences and ii V I concepts, each with a keyboard figure, examples to play and three or four drills.
- 42aaa1d: Add 19 scales, for 31 in all: the modes of harmonic and melodic minor, whole tone, both diminished scales, chromatic, harmonic major, double harmonic and Hungarian minor. Each scale has one of five groups and can have other names. `findScale` finds a scale by any of its names and `parseScale` reads text such as `G lydian b7`. A seven-note scale numbers its degrees 1 to 7, so Altered has a ♭4, and any scale plays in a scale drill.
- 048215a: Write the five scale concepts (Major scale, Natural minor and relative minor, Harmonic and melodic minor, Pentatonic scales, Blues scale) as one text each, with the keys and guitar explanations joined and the repeats cut, and delete the seven lessons they came from.
- eb82c2e: Build the concept search index with MiniSearch. The build writes `search-index.json` from the concept registry, and the app loads it once. Search matches every word typed by its start, allows one wrong letter in longer words, reads sharps, flats, roman numerals and hyphens one way, and lists each concept once with the line that matched. A chord, a progression or a scale with a root gives a shortcut to its lookup page. `@fc/theory` gains `parseProgression`. No page changes yet.
- Updated dependencies [e88ba9e]
- Updated dependencies [48a8a2c]
- Updated dependencies [2752def]
- Updated dependencies [e59fab8]
- Updated dependencies [491b5d8]
- Updated dependencies [9fe5038]
- Updated dependencies [30dbfd4]
- Updated dependencies [42aaa1d]
- Updated dependencies [5472b70]
- Updated dependencies [3c3648f]
- Updated dependencies [a135e7a]
- Updated dependencies [79445af]
- Updated dependencies [eb82c2e]
- Updated dependencies [a014849]
- Updated dependencies [bb761b3]
  - @fc/ui@0.9.0
  - @fc/drills@0.4.0
  - @fc/theory@0.5.0
  - @fc/audio@0.6.0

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
