---
'@fc/theory': minor
'@fc/tonnetz': minor
'@fc/strudel': patch
---

Add the Tonnetz lattice maths. `@fc/theory` places pitch classes on the lattice, gives the major or minor triad of each triangle, its parallel, relative and leading-tone neighbors, and voices a run of chords so each moves to the nearest inversion. The new `@fc/tonnetz` package holds a path of up to eight chords and writes it as one Strudel line of voiced chords, one per bar. `@fc/strudel/testing` evaluates code in Strudel 1.3.0 for tests.
