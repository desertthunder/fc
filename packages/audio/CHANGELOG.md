# @fc/audio

## 0.8.0

### Minor Changes

- 5d0951c: Add a guitar tuner to the practice player. Tune, in the Guitar panel, opens it. It listens to a microphone or a guitar-to-USB cable and shows how flat or sharp each string is, in standard tuning and drop D.

## 0.7.0

### Minor Changes

- 64386be: Play a bar or the whole fitted song to check its notes. `@fc/audio` gets `playNoise`, a hit of filtered noise.

## 0.6.0

### Minor Changes

- 79445af: Rhythm drills can be in 3/4, 6/8, 5/4 and 7/8 as well as 4/4, in eighth-note or quarter-note triplets, and as polyrhythms. A rhythm in `@fc/theory` takes a `meter`, a `split` (steps in each counted beat, replacing `stepsPerBar`) and `groups`, such as 3+2 in 5/4, and a polyrhythm writes the left hand's pattern in `left`. `rhythmMeter` and `METERS` give a rhythm's beats, steps and groups. Thirteen rhythms are added: waltz and eighths in 3/4, two in 6/8, 5/4 in 3+2 and 2+3, 7/8 in 2+2+3 and 3+2+2, eighth and quarter triplets, a shuffle, 3 against 2 and 4 against 3. A drill now has `meter`, `beatsPerBar` and `groups`, and `groupStarts` finds where each group begins; its beats are the counted beats, eighth notes in x/8, and `foot` lists beats rather than sixteenths, two in a bar of 6/8. Grading needs two hits where both hands play together. The click accents the first beat of each later group with the new `accent` click option, the count-in is one bar of the drill's meter, `BeatGrid` takes `groups` and sets each group apart with a line, and the pad view shows a polyrhythm's hands on rows marked L and R.

## 0.5.0

### Minor Changes

- 70d67b5: Add guitar harmonics. `@fc/theory` lists the nodes a player touches (just behind 4, then 5, 7, just behind 9, 12, 19 and 24), and `harmonicNote` gives the pitch a natural or artificial harmonic sounds. `playGuitar` and `playStrum` in `@fc/audio` take `harmonic: true` for a purer tone. In `@fc/ui`, `Fretboard` draws a harmonic as a diamond on the fret wire, and `TabStrip` draws a diamond around the fret number, with the touched fret above an artificial harmonic. Both say what each harmonic sounds, and an artificial one names its fretted note and touched fret.
- e41e63e: Add a plucked guitar string voice, made with no samples. `playGuitar` plucks one string at any pitch from the low D of drop D to fret 24 on the high E string, rings it out or damps it after a duration, and plays a short dark thud when muted. `playStrum` strums a chord down or up with a few milliseconds between strings and damps every string together. The Voices story in `@fc/ui` plays a note, a down strum, an up strum and a muted strum.
- bc8f55d: Technique marks in tab. A tab drill note can carry a hammer-on, pull-off, slide, bend (a half or whole step), vibrato or palm mute, and a slur with no second note after it on the same string throws when the drill is built. The tab strip draws each mark and reads it in its text description, such as "hammer-on to fret 7" or "bend a whole step to E". `playGuitar` takes `pitches` that the string moves to without a new pluck, and "Play it for me" plays tab drills on the plucked string, with slurs, bends that reach their pitch and palm mutes that stop short.
- 09543d6: Add the twelve-bar blues progression (I7, IV7 and V7) with a shuffle strum that swings the off-beats. A swung drill swings its metronome and its guide together, and the guitar chord view lays the twelve bars out in rows of four.

## 0.4.0

### Minor Changes

- 41929ed: Add effects for a group of sounds: a low-pass filter, a tempo-synced echo and a reverb send. Each setting can be set now or ramped to a value at an audio time, even partway through an earlier ramp.
- 44aebb9: Add a step scheduler. `createStepScheduler` calls back once for each step a little ahead of the audio clock, with the step's time, so a busy page does not make it late. The tempo can change while it plays and takes effect from the next step, and `stop` cancels the steps it had scheduled but not played. `secondsPerStep` gives the length of a step.
- 47e5da0: Add four synthesized voices for Stepwise: a pad, a kick, a clap and a closed hat. Each is a function that plays on any audio node at a given time and level, and none loads a sample.

## 0.3.0

### Minor Changes

- a10c8f3: Pad drills play recorded percussion: a woodblock for each hand and a kick drum for the foot, from the OLPC Berklee Sound Library in the Tone.js audio files. `@fc/audio` can load named one-shot sounds with `loadSounds` and play them from their attack with `sound`.

## 0.2.0

### Minor Changes

- 9a9231e: Keys drills now play a recorded piano: the Salamander Grand Piano by Alexander Holm, from the Tone.js audio files. A new Credits page names every recording, its author and its licence, and each page links to it. `@fc/audio` can load recorded notes for the keys voice with `loadSamples`.

## 0.1.0

### Minor Changes

- 85152ad: Add `@fc/audio` (clock maths, metronome click, tones and hits on one shared Web Audio output) and drill playback in the practice app.
