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

## Holding back a site

A workspace listed under `ignore` in `config.json` gets no version, no tag and so no deploy.
Put a new site there until its first release. Until then, do not name it in a changeset. One that names
only that site stays pending, and the release workflow tags no workspace while a changeset is pending.
One that also names another workspace makes `pnpm release:version` fail.

To release the site, do these in one PR: take it off the list, add its first changeset, remove
`isUnreleased` from its entry in `packages/ui/src/sites.ts`, and list it in the main README.
