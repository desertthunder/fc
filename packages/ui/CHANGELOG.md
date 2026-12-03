# @fc/ui

## 0.3.0

### Minor Changes

- 13dc743: Add the primitives built on Bits UI: `Slider`, `Select`, `Tabs`, `Tooltip` and `Popover`, and the overlay family `Dialog`, `Drawer` (modal or docked, left or right) and `Sheet` (rises from the bottom, drag to close).
- f7ef87d: Add the first primitives: `Button`, `IconButton`, `Toggle`, `TextField` and `Panel`. Controls are 28px high with 2px corners, set by new control-size tokens and smaller radii. The homepage link rows take the 2px corners.
- 76adae4: Move the favicon into `@fc/ui` so every app shares one copy.

### Patch Changes

- 9b9403a: Add Storybook, with stories for the ring mark, the watermark and the tokens.

## 0.2.0

### Minor Changes

- 9dd1719: Add the UI foundation: spacing, radius, type and full Oxocarbon tokens, `base.css`, and a shared icons-only UnoCSS preset in `@fc/config` (Bootstrap, Remix and Arcticons). The homepage moves onto them with no visual change.

## 0.1.0

### Minor Changes

- e073fb3: Add the landing page: the ring mark, the name and links to TikTok, YouTube, Instagram, Bandcamp and GitHub, with a load sequence and hover motion. The UI package gains the `RingMark` component, the Geist fonts, Oxocarbon tokens and shared motion tokens.
