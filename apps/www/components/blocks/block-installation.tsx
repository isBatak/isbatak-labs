import type { Block } from "#site/content"

import { LockedCodeTabs } from "../auth/locked-code-tabs"
import { blockInstallSource } from "../auth/locked-source"
import { loginEnabled } from "../auth/login-enabled"
import { CodeBlock, CodeBody } from "../code/code-block"
import { CodeTabs } from "../code/code-tabs"
import { InstallMethodTabs } from "../docs/install-method"
import { PromptCard } from "../tools/setup-prompt"
import {
  blockPrompt,
  blockRegistryUrl,
  blockTarget,
  blockUiComponents,
  blockUsesStyledSystem,
  uiComponentUrl,
} from "./block-meta"
import { blockSource } from "./block-source"

function PresetSetup({ block }: { block: Block }) {
  if (block.presets.length === 0) return null

  return (
    <p>
      Add{" "}
      {block.presets.map((preset, index) => (
        <span key={preset.name}>
          {index > 0 && " and "}
          <code>{preset.name}</code> from <code>{preset.package}</code>
        </span>
      ))}{" "}
      to <code>presets</code> in your Panda config.
    </p>
  )
}

function UiComponents({ names }: { names: string[] }) {
  if (names.length === 0) return null

  return (
    <p>
      It uses these design system components, copied into your project like the rest of them:{" "}
      {names.map((name, index) => (
        <span key={name}>
          {index > 0 && ", "}
          <a href={uiComponentUrl(name)} target="_blank" rel="noopener">
            {name}
          </a>
        </span>
      ))}
      . Point the <code>@isbatak/react-ui/*</code> imports at your copies.
    </p>
  )
}

function StyledSystemNote({ uses }: { uses: boolean }) {
  if (!uses) return null

  return (
    <p>
      The files import from <code>styled-system/*</code>. Change that path if your Panda <code>outdir</code> differs.
    </p>
  )
}

export async function BlockInstallation({ block }: { block: Block }) {
  const [prompt, ui, styledSystem, files] = await Promise.all([
    blockPrompt(block),
    blockUiComponents(block),
    blockUsesStyledSystem(block),
    Promise.all(block.files.map(async (name) => ({ name, code: await blockSource(name, { keepDirectives: true }) }))),
  ])
  const install = [
    `pnpm add ${block.dependencies.join(" ")}`,
    block.devDependencies.length > 0 && `pnpm add -D ${block.devDependencies.join(" ")}`,
  ]
    .filter(Boolean)
    .join("\n")

  return (
    <>
      <PromptCard prompt={prompt} />
      <InstallMethodTabs
        cli={
          <>
            <CodeBlock lang="sh" code={`pnpm dlx shadcn@latest add ${blockRegistryUrl(block)}`} />
            <p>
              This installs the packages and adds the block to <code>{blockTarget("")}</code>.
            </p>
            <PresetSetup block={block} />
            <UiComponents names={ui} />
            <StyledSystemNote uses={styledSystem} />
          </>
        }
        manual={
          <ol>
            <li>
              Install the packages:
              <CodeBlock lang="sh" code={install} />
            </li>
            {block.presets.length > 0 && (
              <li>
                <PresetSetup block={block} />
              </li>
            )}
            {ui.length > 0 && (
              <li>
                <UiComponents names={ui} />
              </li>
            )}
            <li>
              Copy these files into <code>{blockTarget("")}</code>:
              {loginEnabled ? (
                <LockedCodeTabs source={blockInstallSource(block.slug)} scrollable />
              ) : (
                <CodeTabs
                  files={files.map((file) => ({
                    ...file,
                    body: <CodeBody code={file.code} lang="tsx" scrollable />,
                  }))}
                />
              )}
              <StyledSystemNote uses={styledSystem} />
            </li>
          </ol>
        }
      />
    </>
  )
}
