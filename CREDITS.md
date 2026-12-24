# Credits

The samples, fonts, icons and music the functional composer sites are built on, with their licences.

| Asset                                                  | Used in                                                        | Author                              | License                   | Source                                                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------- | ------------------------- | --------------------------------------------------------------------------------------- |
| Geist, Geist Mono and Geist Pixel fonts                | `packages/ui/src/fonts`                                        | Vercel and basement.studio          | SIL Open Font License 1.1 | https://github.com/vercel/geist-font                                                    |
| Noto Music (♭ ♮ ♯ only, ♯ and ♮ raised)                | `packages/ui/src/fonts`                                        | The Noto Project Authors            | SIL Open Font License 1.1 | https://github.com/notofonts/music                                                      |
| Arcticons icons (brand logos)                          | `packages/config`, used in `apps/home`                         | Donnnno and contributors            | CC BY-SA 4.0              | https://github.com/Arcticons-Team/Arcticons                                             |
| Bootstrap Icons                                        | `packages/config`                                              | The Bootstrap Authors               | MIT                       | https://github.com/twbs/icons                                                           |
| Game Icons G clef and F clef                           | `packages/ui/src/staff-marks.ts`, used in `apps/practice`      | game-icons.net contributors         | CC BY 3.0                 | https://github.com/game-icons/icons                                                     |
| Salamander Grand Piano (recorded piano notes)          | `vendor/tone-audio/salamander`, used in `apps/practice`        | Alexander Holm                      | CC BY 3.0                 | https://github.com/Tonejs/audio/tree/master/salamander                                  |
| Web Audio Samples drum kits (Kit8 snare, tom and kick) | `vendor/tone-audio/drum-samples`, used in `apps/practice`      | Chrome Web Audio Team, Google       | Apache 2.0                | https://github.com/GoogleChromeLabs/web-audio-samples/tree/main/src/sounds/drum-samples |
| FreePats direct electric guitar (seven recorded notes) | `packages/audio/src/fixtures/open-strings`, used only in tests | FreePats                            | CC0 1.0                   | https://github.com/freepats/electric-guitar-fsbs-direct                                 |
| Remix Icon                                             | `packages/config`                                              | Remix Design                        | Apache 2.0                | https://github.com/Remix-Design/RemixIcon                                               |
| Ode to Joy (the example song)                          | `apps/lsdj`                                                    | Ludwig van Beethoven, arranged here | Public domain             | https://imslp.org/wiki/Symphony_No.9,_Op.125_(Beethoven,_Ludwig_van)                    |

## Sound samples

Recorded sounds come from [Tonejs/audio](https://github.com/Tonejs/audio), the audio files collected
for [Tone.js](https://tonejs.github.io), added as a git submodule at `vendor/tone-audio`. Each folder
of that repository has its own licence, so not all of it can be used:

| Folder              | Licence                                                                                                                 | Used                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `salamander`        | CC BY 3.0, Alexander Holm                                                                                               | Yes, the piano in `apps/practice`      |
| `berklee`           | CC BY 3.0, OLPC Berklee Sound Library                                                                                   | Not now. Usable with credit            |
| `casio`, `loop`     | CC BY-NC-SA 4.0, Yotam Mann                                                                                             | No: non-commercial and share-alike     |
| `drum-samples`      | None stated in Tonejs/audio. The same kits are in GoogleChromeLabs/web-audio-samples, Copyright 2018 Google, Apache 2.0 | Yes, the pad sounds in `apps/practice` |
| `impulse-responses` | None stated for most files                                                                                              | No, until the licence is known         |

To use another file, add it to `apps/practice/src/lib/samples.json` with its author, licence and
source. The build copies only the files listed there, and the app's Credits page is drawn from the
same list.

## Adding to this list

Add an entry in the same pull request that adds the asset.
