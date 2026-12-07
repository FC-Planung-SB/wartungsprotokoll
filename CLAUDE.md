# CLAUDE.md

## Git workflow (git flow)

Commit, push and merge on your own judgment, without asking first.
Exception: anything touching `master` (see below).

| Branch | From | Merge into | Name |
|---|---|---|---|
| feature | `develop` | `develop` | `feature/<short-topic>` |
| release | `develop` | `master` + `develop` | `release/<version>` |
| hotfix | `master` | `master` + `develop` | `hotfix/<version>` |

- Start every change on a new `feature/` branch from the latest `develop`.
- Finish a feature with `git merge --no-ff` into `develop`, push, then
  delete the feature branch (local and remote).
- Version is shown in the `index.html` footer (`vX.Y`); bump it on the
  release/hotfix branch. Tag releases on `master` as `vX.Y`.
- **Never create, merge or push to `master` (release/hotfix finish) without
  an explicit request**: every merge to `master` deploys to production
  (see README).
- No pull requests unless asked.

## Data format

- The maintenance file format is defined in `schema/wartungsdatei.schema.json`
  with an example in `schema/beispiel-wartungsdatei.json`.
- When changing how `index.html` saves/loads the file, update both and keep
  the example valid against the schema.
