---
'@fc/practice': patch
'@fc/theory': minor
---

Build the concept search index with MiniSearch. The build writes `search-index.json` from the concept registry, and the app loads it once. Search matches every word typed by its start, allows one wrong letter in longer words, reads sharps, flats, roman numerals and hyphens one way, and lists each concept once with the line that matched. A chord, a progression or a scale with a root gives a shortcut to its lookup page. `@fc/theory` gains `parseProgression` and `parseScale`. No page changes yet.
