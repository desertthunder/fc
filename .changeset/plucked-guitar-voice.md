---
'@fc/audio': minor
'@fc/ui': patch
---

Add a plucked guitar string voice, made with no samples. `playGuitar` plucks one string at any pitch from the low D of drop D to fret 24 on the high E string, rings it out or damps it after a duration, and plays a short dark thud when muted. `playStrum` strums a chord down or up with a few milliseconds between strings and damps every string together. The Voices story in `@fc/ui` plays a note, a down strum, an up strum and a muted strum.
