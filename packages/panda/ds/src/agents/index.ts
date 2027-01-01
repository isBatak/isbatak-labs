import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { definePlugin } from "@pandacss/dev"

const startMarker = "<!-- BEGIN:panda-ds-agent-rules -->"
const endMarker = "<!-- END:panda-ds-agent-rules -->"

const block = `${startMarker}

## Design system

Before you write or change UI, read \`node_modules/@isbatak/panda-ds/skills/panda-ds/SKILL.md\` (resolved from this file's directory). It links the guides for this version, including the visual rules. Read the ones your change needs and follow them.

This block is written by \`agentRules()\` in the Panda config when \`panda codegen\` runs. Commit it with your work. To stop it, remove the plugin and then the block.

${endMarker}`

const withBlock = (content: string) => {
  const start = content.indexOf(startMarker)
  const end = content.indexOf(endMarker, start)
  if (start !== -1 && end !== -1) return content.slice(0, start) + block + content.slice(end + endMarker.length)
  return content.trim() === "" ? `${block}\n` : `${content.trimEnd()}\n\n${block}\n`
}

export const writeAgentRules = (directory: string) => {
  const path = join(directory, "AGENTS.md")
  const current = existsSync(path) ? readFileSync(path, "utf8") : ""
  const eol = current.includes("\r\n") ? "\r\n" : "\n"
  const next = withBlock(current.replaceAll("\r\n", "\n")).replaceAll("\n", eol)
  if (next !== current) writeFileSync(path, next)
}

export const agentRules = () =>
  definePlugin({
    name: "panda-ds-agent-rules",
    hooks: {
      "codegen:done": ({ cwd }) => writeAgentRules(cwd ?? process.cwd()),
    },
  })
