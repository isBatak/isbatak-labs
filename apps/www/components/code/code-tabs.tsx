"use client"

import { Tabs } from "@isbatak/react-ui/tabs"
import { createContext, type ReactNode, useContext } from "react"
import { styled } from "styled-system/jsx"

import { Icon, type IconName } from "../ui/icon"
import { TabsCopyButton } from "./copy-button"

export type CodeSurface = "prose" | "preview"

const CodeSurfaceContext = createContext<CodeSurface>("prose")

export const CodeSurfaceProvider = CodeSurfaceContext

const CodeTabsHeader = styled("div", {
  base: {
    display: "flex",
    justifyContent: "space-between",
    gap: "3",
  },
  variants: {
    surface: {
      prose: { alignItems: "flex-end" },
      preview: { alignItems: "center" },
    },
  },
})

const fileIcons: Record<string, IconName> = {
  react: "brand-react",
  preact: "brand-preact",
  solid: "brand-solidjs",
  vanilla: "brand-javascript",
  ts: "brand-typescript",
  tsx: "brand-typescript",
  js: "brand-javascript",
  jsx: "brand-javascript",
  css: "brand-css3",
  vue: "brand-vue",
  svelte: "brand-svelte",
  lit: "brand-lit",
}

const fileIcon = (name: string) =>
  fileIcons[name.toLowerCase()] ?? fileIcons[name.split(".").pop()?.toLowerCase() ?? ""] ?? "file"

interface CodeFile {
  name: string
  code: string
  body: ReactNode
}

export function CodeTabs({ files }: { files: CodeFile[] }) {
  const surface = useContext(CodeSurfaceContext)

  return (
    <Tabs.Root
      className="not-prose"
      data-surface={surface}
      defaultValue={files[0]?.name}
      size="xs"
      variant={surface === "preview" ? "enclosed" : "folder"}
      my="6"
      css={{ "&[data-surface=preview]": { my: "0" } }}
    >
      <CodeTabsHeader surface={surface}>
        <Tabs.List minW="0" overflowX="auto">
          {files.map((file) => (
            <Tabs.Trigger key={file.name} value={file.name} fontFamily="mono" gap="1.5">
              <Icon size="xs" name={fileIcon(file.name)} />
              {file.name}
            </Tabs.Trigger>
          ))}
          <Tabs.Indicator />
        </Tabs.List>
        <TabsCopyButton files={Object.fromEntries(files.map((file) => [file.name, file.code]))} />
      </CodeTabsHeader>
      {files.map((file) => (
        <Tabs.Content key={file.name} value={file.name} p="0">
          {file.body}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )
}
