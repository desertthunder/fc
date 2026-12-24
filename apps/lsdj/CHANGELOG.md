# @fc/lsdj

## 0.2.3

### Patch Changes

- dbe20c2: Put the footer's three sentences on their own lines, and link LSDj to its page.

## 0.2.2

### Patch Changes

- bf1dd95: Say "Your data lives in your browser" where the site tells you where your data is saved. In the LSDj window, all buttons are one height.
- Updated dependencies [7678893]
  - @fc/midi-file@0.2.0

## 0.2.1

### Patch Changes

- Updated dependencies [6f03159]
  - @fc/ui@0.13.0

## 0.2.0

### Minor Changes

- f6753ae: Save your songs, their settings, the open step and the done marks in the browser. Your data exports them to a file, imports them and removes a song.
- 21c9c30: Share one row of icons that opens each site's name on hover, and lists the sites on a phone.

### Patch Changes

- ddbb248: Add `@fc/midi-file`: the LSDj site's MIDI file reader as a package, with the bar and the time in seconds of each beat.
- 42ee1ec: Move the example song, Ode to Joy, from the LSDj site to `@fc/midi-file`.
- Updated dependencies [5d0951c]
- Updated dependencies [5592c5a]
- Updated dependencies [ddbb248]
- Updated dependencies [42ee1ec]
- Updated dependencies [42ee1ec]
- Updated dependencies [ca37276]
- Updated dependencies [21c9c30]
- Updated dependencies [457adb8]
  - @fc/audio@0.8.0
  - @fc/ui@0.12.0
  - @fc/midi-file@0.1.0

## 0.1.0

### Minor Changes

- 4ea955c: Show each step beside a drawn handheld, with LSDj's screen and the buttons to press, for the example song or a MIDI file.
- 64386be: Play a bar or the whole fitted song to check its notes. `@fc/audio` gets `playNoise`, a hit of filtered noise.
- fb8e259: Choose the channels, the row length and the bars of a song, see how much of LSDj it takes and go to a step from a table of the whole song.
- 32cb1f6: Add the MIDI to LSDj site at lsdj.functionalcomposer.dev, with its header, footer and share image.

### Patch Changes

- 7527095: Fit a song to LSDj's four channels, as phrases, chains, song rows and instruments.
- cbdb594: Add a MIDI file reader and the example song, Ode to Joy.
- 0f81e64: List the steps to enter a song in LSDj, with the buttons to press for each row.
- Updated dependencies [64386be]
  - @fc/audio@0.7.0
  - @fc/ui@0.11.0
