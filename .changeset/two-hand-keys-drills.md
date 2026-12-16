---
'@fc/drills': minor
---

Give keys drills a left hand. Every note of a scale, chords, progression or chord changes drill now has a hand, `L` or `R`, and a drill without a `left` setting is all right hand. A scale drill takes `left: 'together'` (the same scale an octave lower) or `left: 'alone'`, and a chord drill takes `left: 'roots'` or `left: { pedal: 'C' }`, always below the chords. Chord changes accept slash chords such as `C/E`, whose bass note the left hand holds. Grading gives each played note to the hand whose part is nearest its pitch at that time, adds a score for each hand in `hands`, and can grade one hand with `hand`, marking the other's events `skipped`.
