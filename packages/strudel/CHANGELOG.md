# @fc/strudel

## 0.1.0

### Minor Changes

- 5c4bb94: Add the book's example pages: `/book/<chapter>-<n>` shows one Strudel example of _Functional Music_ to edit and play, and `/book` lists them by chapter. Addresses that are not pages now get a not-found page. `@fc/strudel/play` plays Strudel code in the browser with Strudel's own synths.

## 0.0.1

### Patch Changes

- ec689a0: Add the Tonnetz lattice maths. `@fc/theory` places pitch classes on the lattice, gives the major or minor triad of each triangle, its parallel, relative and leading-tone neighbors, and voices a run of chords so each moves to the nearest inversion. The new `@fc/tonnetz` package holds a path of up to eight chords and writes it as one Strudel line of voiced chords, one per bar. `@fc/strudel/testing` evaluates code in Strudel 1.3.0 for tests.
