# Changesets

Every app and package in this repo is versioned on its own and keeps its own changelog. Nothing is
published to npm.

Add a changeset to any PR that changes an app or package:

```sh
pnpm changeset
```

Releasing runs `pnpm version` (bump versions, write changelogs) and then `pnpm tag`, which creates
one git tag per released workspace, for example `@fc/home@0.1.0`. App tags trigger a deploy.
