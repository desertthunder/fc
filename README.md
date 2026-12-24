# fc

Apps and shared packages for [functionalcomposer.dev](https://functionalcomposer.dev): tools for
writing, learning and performing live-coded music with [Strudel](https://strudel.cc).

## Layout

| Path                 | What it is                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `apps/home`          | The homepage, served at functionalcomposer.dev                                               |
| `apps/practice`      | Practice drills, served at practice.functionalcomposer.dev                                   |
| `apps/stepwise`      | Step sequencer, served at step.functionalcomposer.dev                                        |
| `apps/tonnetz`       | Geometric chord progressions, served at tntz.functionalcomposer.dev                          |
| `apps/lsdj`          | Turns a MIDI file into the buttons to press in LSDj, served at lsdj.functionalcomposer.dev   |
| `apps/fm1`           | Play along and record on the M-VAVE FM-1, and show its screen, at fm1.functionalcomposer.dev |
| `packages/ui`        | Shared Svelte components and design tokens                                                   |
| `packages/audio`     | Web Audio clock, metronome click, voices, effects and pitch                                  |
| `packages/input`     | Notes from MIDI and computer keyboards, and audio input                                      |
| `packages/midi-file` | Reads and writes MIDI files, with the bar and time of each beat                              |
| `packages/drills`    | Builds practice drills and grades takes                                                      |
| `packages/stepwise`  | The Stepwise grid, screen and players                                                        |
| `packages/tonnetz`   | The Tonnetz screen, chord path and players                                                   |
| `packages/strudel`   | Shared Strudel engine setup, voices, samples and export                                      |
| `packages/theory`    | Scales, chords, progressions and riff seeds                                                  |
| `packages/config`    | Shared ESLint, Prettier and TypeScript settings                                              |

Each app is a SvelteKit site built to static files and gets its own subdomain. Packages are used
from source inside the workspace and are not published to npm.

## Develop

Needs Node 22 or newer and pnpm 10.

```sh
pnpm install
pnpm dev      # run the homepage
pnpm build    # build every app
pnpm check    # typecheck every workspace
pnpm test     # run every workspace's tests
pnpm lint     # prettier and eslint

pnpm --filter @fc/ui storybook   # browse the UI library at localhost:6006
```

The UI library's Storybook is published at [desertthunder.github.io/fc](https://desertthunder.github.io/fc).

## Write an article

An article on the practice site is one Markdown file in `apps/practice/src/lib/concepts/articles`. Add
a file and it gets its page, its place in the Library and search, a PDF and a chapter in the book.
The file's name is the page's address, so do not change it once it has shipped.
[learning-a-piece.md](apps/practice/src/lib/concepts/articles/learning-a-piece.md) uses every part:

- **Front matter:** `title`, `summary` and `tags` are required, `aka` and `buildsOn` are not. Separate
  several with commas. Tags are listed in `concepts/types.ts`, and the first one is the Library topic.
- **Text:** paragraphs, `##` headings, `[[concept-id]]` links to other concepts and `https` links.
- **Sources:** footnotes at the end of a paragraph, such as `[^duke]`, listed at the end of the file as
  `[^duke]: [Title](https://…), by Author. _Publisher, year_`. The page numbers them.
- **Tables:** a Markdown table, then a line that starts with `Table:` for its caption.
- **Examples to play:** an `example` code block with `title`, `detail` and `notes`. `C4` is a note,
  `C4+E4` a chord, `-` a rest and `C4:2` a note of two beats. `beats` sets the usual length and `bpm`
  the tempo.

Bold, italics, lists and images are not drawn yet. The build stops and names them.

## Samples

Recorded sounds come from [Tonejs/audio](https://github.com/Tonejs/audio), a git submodule at
`vendor/tone-audio`. You do not need to check it out: `pnpm dev` and `pnpm build` in `apps/practice`
fetch only the folders they use. To get all of it, run `git submodule update --init`.

## Versions

Every app and package has its own version and changelog, managed with
[Changesets](.changeset/README.md). Add one with `pnpm changeset` in any PR that changes an app or
package.

## License

[AGPL-3.0](LICENSE). Samples and soundfonts keep their own licenses; see [CREDITS.md](CREDITS.md).
