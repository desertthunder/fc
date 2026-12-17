---
'@fc/theory': minor
'@fc/practice': minor
---

Add six chord types: 9, maj9, m9, 11, 13 and 7sus4. `@fc/theory` gives each its intervals, its symbol and, through the new `chordTypeName`, its name, and `parseChordSymbol` reads them, such as `Dm9` and `G13`. The new `voicedIntervals` leaves out the notes players leave out: the fifth of a 9, the third of an 11, and the fifth and eleventh of a 13. `chordShapes` gives none of them a guitar shape yet, and `chordShape` now throws where there is no shape instead of returning open strings. The Chords page lists the six types, draws and plays each on keys with that voicing, and on guitar says "No guitar shape yet" and marks the roots on the neck.
