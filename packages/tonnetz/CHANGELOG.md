# @fc/tonnetz

## 0.1.10

### Patch Changes

- Updated dependencies [6f03159]
  - @fc/ui@0.13.0

## 0.1.9

### Patch Changes

- Updated dependencies [5d0951c]
- Updated dependencies [5592c5a]
- Updated dependencies [42ee1ec]
- Updated dependencies [ca37276]
- Updated dependencies [21c9c30]
- Updated dependencies [457adb8]
  - @fc/audio@0.8.0
  - @fc/ui@0.12.0

## 0.1.8

### Patch Changes

- Updated dependencies [64386be]
  - @fc/audio@0.7.0
  - @fc/ui@0.11.0

## 0.1.7

### Patch Changes

- Updated dependencies [fdb1f84]
- Updated dependencies [221bce0]
- Updated dependencies [b0d955a]
  - @fc/ui@0.11.0
  - @fc/theory@0.7.0

## 0.1.6

### Patch Changes

- Updated dependencies [f9fb609]
- Updated dependencies [d48fc1c]
  - @fc/theory@0.6.0
  - @fc/ui@0.10.0

## 0.1.5

### Patch Changes

- Updated dependencies [e88ba9e]
- Updated dependencies [48a8a2c]
- Updated dependencies [e59fab8]
- Updated dependencies [491b5d8]
- Updated dependencies [9fe5038]
- Updated dependencies [42aaa1d]
- Updated dependencies [5472b70]
- Updated dependencies [3c3648f]
- Updated dependencies [a135e7a]
- Updated dependencies [79445af]
- Updated dependencies [eb82c2e]
- Updated dependencies [a014849]
  - @fc/ui@0.9.0
  - @fc/theory@0.5.0
  - @fc/audio@0.6.0

## 0.1.4

### Patch Changes

- Updated dependencies [c177108]
- Updated dependencies [0b30949]
- Updated dependencies [b6f920b]
- Updated dependencies [db39317]
  - @fc/ui@0.8.0

## 0.1.3

### Patch Changes

- Updated dependencies [e6bff91]
- Updated dependencies [74b550e]
- Updated dependencies [4f5d5fb]
- Updated dependencies [baa6842]
- Updated dependencies [fa04719]
- Updated dependencies [70d67b5]
- Updated dependencies [a2afe7d]
- Updated dependencies [e41e63e]
- Updated dependencies [5411179]
- Updated dependencies [bc8f55d]
- Updated dependencies [09543d6]
- Updated dependencies [3b7220b]
- Updated dependencies [95d85ea]
  - @fc/theory@0.4.0
  - @fc/ui@0.7.0
  - @fc/audio@0.5.0

## 0.1.2

### Patch Changes

- dbfa691: Plainer copy. The home page lists Stepwise as "Step sequencer" and Tonnetz as "Geometric chord progression map", drops the line beside Credits, and its credits page ends with a "Back home" link. The Stepwise, Tonnetz and practice credits copy says what it means in fewer words.

## 0.1.1

### Patch Changes

- Updated dependencies [636fb99]
  - @fc/ui@0.6.1

## 0.1.0

### Minor Changes

- ec689a0: Add the Tonnetz lattice maths. `@fc/theory` places pitch classes on the lattice, gives the major or minor triad of each triangle, its parallel, relative and leading-tone neighbors, and voices a run of chords so each moves to the nearest inversion. The new `@fc/tonnetz` package holds a path of up to eight chords and writes it as one Strudel line of voiced chords, one per bar. `@fc/strudel/testing` evaluates code in Strudel 1.3.0 for tests.
- 8c152e1: Add the Tonnetz screen. Tapping a triangle adds its chord to a loop of up to eight, one bar each, voiced so each chord moves to the nearest inversion. The screen outlines and names the three neighbor moves from the last chord, notes a chord outside the key with an Undo, refuses a ninth chord with a message, and shows the Strudel code of the path. A Web Audio player on `@fc/audio` plays the loop with drums, an arp and a pad under it, and `@fc/tonnetz/testing` holds the test every Tonnetz player must pass.

### Patch Changes

- Updated dependencies [41929ed]
- Updated dependencies [18a6fc0]
- Updated dependencies [abd44b4]
- Updated dependencies [44aebb9]
- Updated dependencies [b1b1e66]
- Updated dependencies [47e5da0]
- Updated dependencies [ec689a0]
  - @fc/audio@0.4.0
  - @fc/ui@0.6.0
  - @fc/theory@0.3.0
