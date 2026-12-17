---
'@fc/theory': minor
'@fc/drills': minor
'@fc/audio': minor
'@fc/ui': minor
'@fc/practice': minor
---

Rhythm drills can be in 3/4, 6/8, 5/4 and 7/8 as well as 4/4, in eighth-note or quarter-note triplets, and as polyrhythms. A rhythm in `@fc/theory` takes a `meter`, a `split` (steps in each counted beat, replacing `stepsPerBar`) and `groups`, such as 3+2 in 5/4, and a polyrhythm writes the left hand's pattern in `left`. `rhythmMeter` and `METERS` give a rhythm's beats, steps and groups. Thirteen rhythms are added: waltz and eighths in 3/4, two in 6/8, 5/4 in 3+2 and 2+3, 7/8 in 2+2+3 and 3+2+2, eighth and quarter triplets, a shuffle, 3 against 2 and 4 against 3. A drill now has `meter`, `beatsPerBar` and `groups`, and `groupStarts` finds where each group begins; its beats are the counted beats, eighth notes in x/8, and `foot` lists beats rather than sixteenths, two in a bar of 6/8. Grading needs two hits where both hands play together. The click accents the first beat of each later group with the new `accent` click option, the count-in is one bar of the drill's meter, `BeatGrid` takes `groups` and sets each group apart with a line, and the pad view shows a polyrhythm's hands on rows marked L and R.
