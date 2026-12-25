# @fc/stepwise

## 0.1.11

### Patch Changes

- 6907b2d: Remove the notice that an empty grid showed. Random and Start from are in the controls above it.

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

- 159f92a: Add the Stepwise model: a grid of 12 rows and 4 to 32 steps in any key, the events each step plays, the pattern code, the sparse, balanced and dense presets, Random by density, the `Player` type with the test every player must pass, and the Strudel export.
- b1b1e66: Add the Stepwise screen (`@fc/stepwise/Stepwise.svelte`) and its Web Audio player (`@fc/stepwise/web-audio`). The screen takes a `Player` and holds the grid, key, scale, progression, transport, the seven layers, Start from, Random, Clear, Build, the filter, echo and tempo sliders, the status line, a phone layout with 8-step pages, a 16-step overview and a Sound sheet, and the first visit and no sound notices. `Player` gains an optional `build`, and the model gains `buildEventsAt`, `rollsAt` and `barsToDrop`.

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
