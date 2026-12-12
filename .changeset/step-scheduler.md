---
'@fc/audio': minor
---

Add a step scheduler. `createStepScheduler` calls back once for each step a little ahead of the audio clock, with the step's time, so a busy page does not make it late. The tempo can change while it plays and takes effect from the next step, and `stop` cancels the steps it had scheduled but not played. `secondsPerStep` gives the length of a step.
