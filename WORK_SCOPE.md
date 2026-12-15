# Work scope

## Repository boundary

This task is implemented **only** in `kdinya/ha-smart-heating-card-beta`.

The production repository `kdinya/ha-smart-heating` is read-only for this work. It may be consulted only for:

- comparing the current production behavior;
- checking compatibility with the existing Smart Heating entity/service contract;
- taking a specific existing feature into the beta card when that feature is intentionally requested or needed for compatibility.

No commits, branches, tags, releases, files or configuration changes may be made in the production repository as part of beta development.

## Compatibility rule

The beta card must preserve the existing Smart Heating backend contract. Visual redesign, responsive layout and the reduced block-based editor belong in this repository. Production changes are considered only later, after the beta is validated and the user explicitly asks for a separate production migration.

## Change checklist

Before every beta commit:

1. Confirm the working directory is `ha-smart-heating-card-beta`.
2. Confirm no production repository is included in the commit.
3. Run JavaScript syntax, mirror-file and headless interaction checks.
4. Document any behavior or storage migration that affects existing users.
