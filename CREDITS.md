# Credits

The samples, fonts and icons the functional composer sites are built on, with their licences.

| Asset                                                   | Used in                                                 | Author                                             | License                   | Source                                                 |
| ------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------- | ------------------------- | ------------------------------------------------------ |
| Geist, Geist Mono and Geist Pixel fonts                 | `packages/ui/src/fonts`                                 | Vercel and basement.studio                         | SIL Open Font License 1.1 | https://github.com/vercel/geist-font                   |
| Arcticons icons (brand logos)                           | `packages/config`, used in `apps/home`                  | Donnnno and contributors                           | CC BY-SA 4.0              | https://github.com/Arcticons-Team/Arcticons            |
| Bootstrap Icons                                         | `packages/config`                                       | The Bootstrap Authors                              | MIT                       | https://github.com/twbs/icons                          |
| Salamander Grand Piano (recorded piano notes)           | `vendor/tone-audio/salamander`, used in `apps/practice` | Alexander Holm                                     | CC BY 3.0                 | https://github.com/Tonejs/audio/tree/master/salamander |
| OLPC Berklee Sound Library (woodblocks and a kick drum) | `vendor/tone-audio/berklee`, used in `apps/practice`    | Berklee College of Music, for One Laptop per Child | CC BY 3.0                 | https://github.com/Tonejs/audio/tree/master/berklee    |
| Remix Icon                                              | `packages/config`                                       | Remix Design                                       | Apache 2.0                | https://github.com/Remix-Design/RemixIcon              |

## Sound samples

Recorded sounds come from [Tonejs/audio](https://github.com/Tonejs/audio), the audio files collected
for [Tone.js](https://tonejs.github.io), added as a git submodule at `vendor/tone-audio`. Each folder
of that repository has its own licence, so not all of it can be used:

| Folder              | Licence                                     | Used                                   |
| ------------------- | ------------------------------------------- | -------------------------------------- |
| `salamander`        | CC BY 3.0, Alexander Holm                   | Yes, the piano in `apps/practice`      |
| `berklee`           | CC BY 3.0, OLPC Berklee Sound Library       | Yes, the pad sounds in `apps/practice` |
| `casio`, `loop`     | CC BY-NC-SA 4.0, Yotam Mann                 | No: non-commercial and share-alike     |
| `drum-samples`      | None stated (from cwilso/web-audio-samples) | No, until the licence is known         |
| `impulse-responses` | None stated for most files                  | No, until the licence is known         |

To use another file, add it to `apps/practice/src/lib/samples.json` with its author, licence and
source. The build copies only the files listed there, and the app's Credits page is drawn from the
same list.

## Adding to this list

Add an entry in the same pull request that adds the asset.
