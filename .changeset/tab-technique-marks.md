---
'@fc/drills': minor
'@fc/ui': minor
'@fc/audio': minor
'@fc/practice': patch
---

Technique marks in tab. A tab drill note can carry a hammer-on, pull-off, slide, bend (a half or whole step), vibrato or palm mute, and a slur with no second note after it on the same string throws when the drill is built. The tab strip draws each mark and reads it in its text description, such as "hammer-on to fret 7" or "bend a whole step to E". `playGuitar` takes `pitches` that the string moves to without a new pluck, and "Play it for me" plays tab drills on the plucked string, with slurs, bends that reach their pitch and palm mutes that stop short.
