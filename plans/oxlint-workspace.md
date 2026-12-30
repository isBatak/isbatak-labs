# Oxlint: lint each package with its own Panda config

Blocked until `@pandacss/eslint-plugin` 2.9.0 is on npm and a day old (`minimumReleaseAge`). It ships
[panda@d0f8ffe](https://github.com/chakra-ui/panda/commit/d0f8ffe93f74905743d4cd0dd59c0948ff8a248d), queued in
[release PR #4188](https://github.com/chakra-ui/panda/pull/4188). Released 2.8.0 doesn't have it.

## Why

Everything outside `apps/www` is linted against the panda-ds config today. With 2.9.0, one run at the root uses the
closest `panda.config.ts`, so compositions, promos, storybook-shared, studio, solid, vue and analog get their own, and
the local plugin adapters go away.

A scratch port of the selection logic on 2.6.0 (2026-12-26) gave zero findings on the whole repo, in about 2s as before.

## Todo

1. [ ] Bump every `@pandacss/*` entry in the `pnpm-workspace.yaml` catalog to 2.9.0.
2. [ ] Port `patches/@pandacss__eslint-plugin@2.6.0.patch` (`prefer-token` ignores `[bracketed]` values). 2.8.0 still
       lacks the fix; drop the patch if 2.9.0 has it. Update `patchedDependencies` either way.
3. [ ] Add a root `panda.config.ts` that falls back to the panda-ds theme. Packages without a config are skipped
       silently otherwise: `packages/ui/react`, `packages/ui/svelte`, the per-framework storybooks. Using the panda-ds
       config as the fallback worked in the port; a real root file is untested, and its presets must resolve from the
       root.
4. [ ] Root `.oxlintrc.json`: set `"jsPlugins": ["@pandacss/eslint-plugin/oxlint"]` and add an override that turns
       `@pandacss/prefer-token` off for `apps/www/components/ds-demos/concentric/**`.
5. [ ] Delete `oxlint-panda.mjs`, `apps/www/oxlint-panda.mjs` and `apps/www/.oxlintrc.json`.
6. [ ] Build every preset before linting, in the `ci.yml` lint job and `ci:local`. All configs load at startup, and the
       current codegen step doesn't build `caliper`, `code-preview` or `swipeable-list`.
7. [ ] Check `.claude/hooks/lint-edited.sh`: startup for a single file went from about 0.2s to 0.9s in the port. A fresh
       clone also can't lint until the presets are built.

## Verify

- [ ] Put `css({ border: "1px solid {colors.nope.500}", padding: "16px" })` in a temporary file in each of
      `packages/ui/react`, `packages/ui/svelte`, `apps/storybook-react`, `apps/compositions` and `apps/www`. Each must
      report `no-invalid-token-paths` and `prefer-token`. Delete the files.
- [ ] `pnpm lint --deny-warnings` passes at the root, and in a clean checkout after only the CI lint job's steps.
- [ ] `pnpm typecheck` and `pnpm test` pass after the Panda bump.
