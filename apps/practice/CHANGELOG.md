# @fc/practice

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
