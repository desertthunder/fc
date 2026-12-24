# @fc/input

## 0.4.0

### Minor Changes

- 7678893: A note from a MIDI device says its `channel`.

## 0.3.0

### Minor Changes

- 7884f95: `createAudioInput` can ask for two channels with `stereo`, and gives the open input as an audio node in `source`, so a page can record it.
- 5d0951c: Add a guitar tuner to the practice player. Tune, in the Guitar panel, opens it. It listens to a microphone or a guitar-to-USB cable and shows how flat or sharp each string is, in standard tuning and drop D.
- 457adb8: A note from a MIDI device says which device sent it.

## 0.2.0

### Minor Changes

- 5bf100f: Add the drill player. Start a drill, play along on a MIDI keyboard, the computer keyboard or the on-screen keys and pads, and get a grade with timing for every note. Takes are saved and move the drill's next due day. `createNoteInput` takes a `tap` option to leave the space bar alone.

## 0.1.0

### Minor Changes

- fae4cce: Add `@fc/input`: notes from MIDI keyboards, the computer keyboard and on-screen keys through one listener, with a MIDI status for the screen.
- 49d9a30: Add the practice landing page with a piano that plays, and extend the computer-key range up to the E an octave and a third above the base note.
