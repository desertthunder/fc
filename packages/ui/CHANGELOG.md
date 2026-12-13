# @fc/ui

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
