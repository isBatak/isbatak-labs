import { type Block, blocks } from "#site/content"

import { SITE_URL } from "../docs/site-url"
import { REPO_URL } from "../layout/site-links"
import { blockSource } from "./block-source"

export const sortedBlocks = () => blocks.toSorted((a, b) => a.order - b.order)

export const getBlock = (slug: string) => blocks.find((block) => block.slug === slug)

export const blockRegistryUrl = (block: Block) => `${SITE_URL}/r/${block.slug}.json`

export const blockTarget = (file: string) => `src/components/blocks/${file}`

export const uiComponentUrl = (name: string) => `${REPO_URL}/tree/main/packages/ui/react/src/components/${name}`

const uiImport = /from "@isbatak\/react-ui\/([\w-]+)"/g

export async function blockUiComponents(block: Block) {
  const sources = await Promise.all(block.files.map((file) => blockSource(file)))
  const names = sources.flatMap((source) => [...source.matchAll(uiImport)].map((match) => match[1]!))
  return [...new Set(names)].toSorted()
}

export async function blockUsesStyledSystem(block: Block) {
  const sources = await Promise.all(block.files.map((file) => blockSource(file)))
  return sources.some((source) => source.includes('from "styled-system/'))
}

export async function blockRegistryItem(block: Block) {
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: block.slug,
    type: "registry:block",
    title: block.title,
    description: block.description,
    dependencies: block.dependencies,
    devDependencies: block.devDependencies,
    files: await Promise.all(
      block.files.map(async (file) => ({
        path: `registry/blocks/${block.slug}/${file}`,
        type: "registry:component",
        target: `~/${blockTarget(file)}`,
        content: await blockSource(file, { keepDirectives: true }),
      })),
    ),
  }
}

const list = (items: string[]) => {
  const quoted = items.map((item) => `\`${item}\``)
  return quoted.length > 1 ? `${quoted.slice(0, -1).join(", ")} and ${quoted.at(-1)}` : (quoted[0] ?? "")
}

export async function blockPrompt(block: Block) {
  const url = blockRegistryUrl(block)
  const ui = await blockUiComponents(block)
  const styledSystem = await blockUsesStyledSystem(block)
  const packages = [...block.dependencies, ...block.devDependencies]

  const steps = [
    `Check the setup. The block needs React 19 and Panda CSS with \`designSystem: "@isbatak/panda-ds"\` in the Panda config. If that's missing, set it up first by following ${SITE_URL}/ds/installation. If the project doesn't use React, stop and tell me.`,
    `Install it with the shadcn CLI. Swap \`pnpm dlx\` for \`npx\`, \`yarn dlx\` or \`bunx\` to match the project's lockfile:

pnpm dlx shadcn@latest add ${url}

This installs ${list(packages)} and writes ${list(block.files.map(blockTarget))}. If the CLI can't run here, install those packages yourself and write the files listed in ${url} (each entry has its content and target path). If the project keeps components somewhere other than \`src/components\`, move the files there.`,
    block.presets.length > 0 &&
      `Add ${list(block.presets.map((preset) => preset.name))} to \`presets\` in the Panda config, imported from ${list(block.presets.map((preset) => preset.package))}.`,
    ui.length > 0 &&
      `The block imports the design system components ${list(ui)} from \`@isbatak/react-ui/<name>\`. That package isn't on npm: the components are copied into each project. For each one, point the import at the project's own copy if it has one. Otherwise copy the folder from ${uiComponentUrl("<name>")} into the project's UI components folder and update the import.${ui.includes("icon") ? " The `Icon` component reads its sprite from `@isbatak/icons`, which isn't on npm either. If the project has no copy of it, use the project's icon library for the same glyphs instead." : ""}`,
    styledSystem &&
      "The files import from `styled-system/*`, Panda's output folder. If the project's `outdir` or import alias differs, update those imports.",
    "Make sure the Panda config's `include` covers the new files, then run `panda codegen`.",
    `The block is a starting point, not a dependency: it's plain source in the project now, so rename it, swap the sample data for real data and restyle it to fit. Render \`<${block.component} />\` somewhere to try it.`,
    `Start the dev server, ${block.check}, then stop it. If you can't run it, tell me how to check it myself.`,
  ].filter((step): step is string => Boolean(step))

  return `Add the ${block.title} block from isbatak-labs to this project as code I own. ${block.description} Docs: ${SITE_URL}${block.permalink}

${steps.map((step, index) => `${index + 1}. ${step}`).join("\n\n")}`
}
