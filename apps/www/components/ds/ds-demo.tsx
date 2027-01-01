import manifest from "@isbatak/compositions/manifest.json"
import { styled } from "styled-system/jsx"

import { dsSource } from "../auth/locked-source"
import type { DemoCalloutsConfig } from "./demo-callouts"
import { DemoPreview } from "./demo-preview"
import { DsDemoView } from "./ds-demo-view"
import type { DsFrameworkId } from "./ds-framework"

type DsDemoFiles = Partial<Record<DsFrameworkId, { lang: string; code: string }>>

const frameworkLabels: Record<DsFrameworkId, string> = {
  react: "React",
  vue: "Vue",
  svelte: "Svelte",
  solid: "Solid",
}

const Unavailable = styled("p", {
  base: {
    my: "6",
    p: "4",
    textStyle: "sm",
    color: "fg.muted",
    borderWidth: "1px",
    borderRadius: "l2",
  },
})

export const getDsDemo = (id: string, framework: DsFrameworkId) =>
  (manifest.ds.find((demo) => demo.id === id)?.frameworks as DsDemoFiles | undefined)?.[framework]

export const hasDsDemo = (id: string) => manifest.ds.some((demo) => demo.id === id)

interface DsDemoProps {
  id: string
  framework: DsFrameworkId
  callouts?: DemoCalloutsConfig
}

function NotAvailable({ framework }: { framework: DsFrameworkId }) {
  return <Unavailable className="not-prose">Not available for {frameworkLabels[framework]} yet.</Unavailable>
}

export function DsDemo({ id, framework, callouts }: DsDemoProps) {
  if (!hasDsDemo(id)) throw new Error(`No design system demo is registered as "${id}"`)
  const file = getDsDemo(id, framework)
  if (!file) return <NotAvailable framework={framework} />

  return (
    <DemoPreview source={dsSource(framework, id)} code={file.code} lang={file.lang} callouts={callouts}>
      <DsDemoView id={id} framework={framework} />
    </DemoPreview>
  )
}
