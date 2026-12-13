# @fc/audio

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
