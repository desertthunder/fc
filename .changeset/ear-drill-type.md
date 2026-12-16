---
'@fc/drills': minor
---

Add an ear drill. `{ type: 'ear', kind, answers }` plays a sound and asks what it was, in six kinds: an interval going up, going down or together, a chord's type, a scale degree after I IV V I, a chord of the key after its I chord, a scale up and down, and a cadence after the I chord. `buildEarDrill` draws ten questions from the two to seven answers, never the same answer or key twice in a row, from a random source that `seededRandom` can make repeatable. Each question lists the notes to play in seconds and its answer, `checkEarAnswer` says right or wrong in words such as "It was a perfect fifth: G up to D.", and `earScore` gives the questions right out of ten. An ear drill has no tempo, count-in or instrument, and `buildDrill` refuses one.
