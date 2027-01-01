import type { ReactNode } from "react"

import { loginEnabled } from "../auth/login-enabled"
import { CodeBody } from "../code/code-block"
import { DemoCallouts, type DemoCalloutsConfig } from "./demo-callouts"
import { DemoShell } from "./demo-shell"

interface DemoPreviewProps {
  source: string
  code: string
  lang: string
  children: ReactNode
  callouts?: DemoCalloutsConfig
}

export function DemoPreview({ source, code, lang, children, callouts }: DemoPreviewProps) {
  const preview = callouts ? <DemoCallouts {...callouts}>{children}</DemoCallouts> : children
  if (loginEnabled) return <DemoShell source={source}>{preview}</DemoShell>

  return (
    <DemoShell code={code.trimEnd()} body={<CodeBody code={code} lang={lang} />}>
      {preview}
    </DemoShell>
  )
}
