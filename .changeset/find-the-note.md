---
'@fc/drills': minor
'@fc/ui': minor
'@fc/practice': minor
---

Add a find the note drill. In `@fc/drills`, `{ type: 'find', find }` asks one note a bar, either a note on a string or an interval up from a starting place, to be played on beat 3, and leaves out sharp and flat answers unless `accidentals` is set. `Fretboard` in `@fc/ui` takes `dim` to draw some strings faint. The practice player shows the question on beat 1 and the place on beat 3, dims the strings the note is not on, and announces both to screen readers. Its Find the note panel saves two switches: show the place on beat 3 (off, it shows once the bar is over) and sharps and flats.
