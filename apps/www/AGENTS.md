<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:panda-ds-agent-rules -->

## Design system

Before you write or change UI, use the `panda-ds` skill. If you don't have it, read `node_modules/@isbatak/panda-ds/skills/panda-ds/SKILL.md` (resolved from this file's directory) instead. Follow the guides it links that your change needs, including the visual rules.

This block is written by `agentRules()` in the Panda config when `panda codegen` runs. Commit it with your work. To stop it, remove the plugin and then the block.

<!-- END:panda-ds-agent-rules -->
