---
'@fc/theory': minor
---

Add fretboard maths: `noteAt` gives the note at a string and fret, `placesOf` finds every place a note sits in a range of frets, and `scalePositions` gives the five CAGED positions of any scale with a finger for each note. Each takes a tuning, and positions in a tuning with a lowered string keep that string's notes and move them along it.
