---
'@fc/ui': minor
---

Add `Fretboard`, a guitar neck drawn from the player's side: the highest string on top and the nut on the left, or mirrored for a left-handed player. It takes any tuning and string count and a range of frets, and draws fret markers, fret numbers, string names and dots with a role (next note, root, chord note, in the scale, faded) and a label. A root dot is a square. The board takes one tab stop, moves between places with the arrow keys, Home and End, says each place, such as "String 3, fret 5, C", and describes all its dots in text. Adds the `--fc-blue-light` token.
