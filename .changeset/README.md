# Changesets

Every app and package in this repo is versioned on its own and keeps its own changelog. Nothing is
published to npm.

Add a changeset to any PR that changes an app or package:

```sh
pnpm changeset
```

On `main`, the release workflow keeps a "chore: version packages" PR open while changesets are pending.
Merging it bumps versions and writes changelogs (`pnpm release:version`). The next run then creates
one git tag per released workspace (`pnpm release:tag`), for example `@fc/home@0.1.0`. App tags
trigger a deploy.
