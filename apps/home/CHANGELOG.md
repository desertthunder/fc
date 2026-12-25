# @fc/home

## 0.9.2

### Patch Changes

- c7c51ea: Keep the text of an app card inside the card, and describe Practice, MIDI to LSDj and FM-1 more plainly.
- 3644462: Break the description of an app card into lines of even length, so a narrow phone does not split "M-VAVE".

## 0.9.1

### Patch Changes

- 21109a2: Add the Screen tab, which shows the FM-1's screen in the browser.

## 0.9.0

### Minor Changes

- 6f03159: Link to the FM-1 site.

### Patch Changes

- Updated dependencies [6f03159]
  - @fc/ui@0.13.0

## 0.8.0

### Minor Changes

- 7400116: Link to MIDI to LSDj.
- 21c9c30: Share one row of icons that opens each site's name on hover, and lists the sites on a phone.

### Patch Changes

- 21c9c30: Show the apps and links as rows of icons that open on hover, and as named lists on a phone.
- Updated dependencies [5592c5a]
- Updated dependencies [42ee1ec]
- Updated dependencies [ca37276]
- Updated dependencies [21c9c30]
- Updated dependencies [457adb8]
  - @fc/ui@0.12.0

## 0.7.1

### Patch Changes

- 58849d1: Link the Functional Music Theory PDF from both home pages: a "Printable notes (PDF)" button on the practice home, and a "Printable notes" row under Apps on functionalcomposer.dev.

## 0.7.0

### Minor Changes

- 5c4bb94: Add the book's example pages: `/book/<chapter>-<n>` shows one Strudel example of _Functional Music_ to edit and play, and `/book` lists them by chapter. Addresses that are not pages now get a not-found page. `@fc/strudel/play` plays Strudel code in the browser with Strudel's own synths.

### Patch Changes

- Updated dependencies [5c4bb94]
- Updated dependencies [fdb1f84]
- Updated dependencies [b0d955a]
  - @fc/strudel@0.1.0
  - @fc/ui@0.11.0

## 0.6.5

### Patch Changes

- Updated dependencies [d48fc1c]
  - @fc/ui@0.10.0

## 0.6.4

### Patch Changes

- Updated dependencies [e88ba9e]
- Updated dependencies [48a8a2c]
- Updated dependencies [491b5d8]
- Updated dependencies [9fe5038]
- Updated dependencies [a135e7a]
- Updated dependencies [79445af]
- Updated dependencies [a014849]
  - @fc/ui@0.9.0

## 0.6.3

### Patch Changes

- Updated dependencies [c177108]
- Updated dependencies [0b30949]
- Updated dependencies [b6f920b]
- Updated dependencies [db39317]
  - @fc/ui@0.8.0

## 0.6.2

### Patch Changes

- Updated dependencies [4f5d5fb]
- Updated dependencies [baa6842]
- Updated dependencies [70d67b5]
- Updated dependencies [e41e63e]
- Updated dependencies [bc8f55d]
- Updated dependencies [3b7220b]
- Updated dependencies [95d85ea]
  - @fc/ui@0.7.0

## 0.6.1

### Patch Changes

- dbfa691: Plainer copy. The home page lists Stepwise as "Step sequencer" and Tonnetz as "Geometric chord progression map", drops the line beside Credits, and its credits page ends with a "Back home" link. The Stepwise, Tonnetz and practice credits copy says what it means in fewer words.

## 0.6.0

### Minor Changes

- 44b4a96: Link Stepwise and Tonnetz from the Apps group.

### Patch Changes

- Updated dependencies [636fb99]
  - @fc/ui@0.6.1

## 0.5.1

### Patch Changes

- Updated dependencies [18a6fc0]
- Updated dependencies [abd44b4]
- Updated dependencies [b1b1e66]
  - @fc/ui@0.6.0

## 0.5.0

### Minor Changes

- bfab82a: Add share images. A link to functionalcomposer.dev or to practice now shows a picture, a title and a line of description when it is shared. The homepage's description is now about the music and who makes it.

## 0.4.0

### Minor Changes

- a4f96a5: Add a way to send feedback. Every practice page has the feedback address in its footer, and the email it opens already names the page and drill. The homepage lists the address with the other links.
- a4f96a5: Practice has a proper site footer on every page: what the site is, the sections, credits, the source and where to send feedback. The homepage gains a Credits page at /credits, rendered from the repository's CREDITS.md, and links to it.

### Patch Changes

- Updated dependencies [baf2167]
  - @fc/ui@0.5.0

## 0.3.1

### Patch Changes

- Updated dependencies [816c32c]
- Updated dependencies [55007cd]
  - @fc/ui@0.4.1

## 0.3.0

### Minor Changes

- f70160f: Add an Apps group above the social links, with Practice as its first entry.

### Patch Changes

- Updated dependencies [857dac3]
- Updated dependencies [338f053]
  - @fc/ui@0.4.0

## 0.2.2

### Patch Changes

- f7ef87d: Add the first primitives: `Button`, `IconButton`, `Toggle`, `TextField` and `Panel`. Controls are 28px high with 2px corners, set by new control-size tokens and smaller radii. The homepage link rows take the 2px corners.
- 76adae4: Move the favicon into `@fc/ui` so every app shares one copy.
- Updated dependencies [13dc743]
- Updated dependencies [f7ef87d]
- Updated dependencies [76adae4]
- Updated dependencies [9b9403a]
  - @fc/ui@0.3.0

## 0.2.1

### Patch Changes

- 9dd1719: Add the UI foundation: spacing, radius, type and full Oxocarbon tokens, `base.css`, and a shared icons-only UnoCSS preset in `@fc/config` (Bootstrap, Remix and Arcticons). The homepage moves onto them with no visual change.
- Updated dependencies [9dd1719]
  - @fc/ui@0.2.0

## 0.2.0

### Minor Changes

- e073fb3: Add the landing page: the ring mark, the name and links to TikTok, YouTube, Instagram, Bandcamp and GitHub, with a load sequence and hover motion. The UI package gains the `RingMark` component, the Geist fonts, Oxocarbon tokens and shared motion tokens.

### Patch Changes

- Updated dependencies [e073fb3]
  - @fc/ui@0.1.0

## 0.1.0

### Minor Changes

- b72fe4a: Add the placeholder homepage.
