import type { ReactNode } from "react"
import { Tabs } from "@isbatak/react-ui/tabs"
import { styled } from "styled-system/jsx"

import { LockedCodeTabs } from "../auth/locked-code-tabs"
import { blockExampleSource } from "../auth/locked-source"
import { loginEnabled } from "../auth/login-enabled"
import { CodeBody } from "../code/code-block"
import { CodeTabs } from "../code/code-tabs"
import { blockSource } from "./block-source"

const Preview = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minH: "72",
    p: "8",
  },
})

export async function BlockExample({
  slug,
  files: names,
  children,
}: {
  slug: string
  files: string[]
  children: ReactNode
}) {
  const files = await Promise.all(names.map(async (name) => ({ name, code: await blockSource(name) })))

  return (
    <Tabs.Root className="not-prose" defaultValue="preview" size="xs" variant="folder">
      <Tabs.List>
        <Tabs.Trigger value="preview">Preview</Tabs.Trigger>
        <Tabs.Trigger value="code">Code</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="preview" p="0">
        <Preview>{children}</Preview>
      </Tabs.Content>
      <Tabs.Content value="code" p="0">
        {loginEnabled ? (
          <LockedCodeTabs source={blockExampleSource(slug)} scrollable flush />
        ) : (
          <CodeTabs
            files={files.map((file) => ({
              ...file,
              body: <CodeBody code={file.code} lang="tsx" scrollable />,
            }))}
          />
        )}
      </Tabs.Content>
    </Tabs.Root>
  )
}
