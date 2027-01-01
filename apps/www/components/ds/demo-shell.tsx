"use client"

import { useCodePreviewContext } from "@isbatak/ark-code-preview/react"
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from "react"

import { CodeLock } from "../auth/code-lock"
import { takeLoginReturn } from "../auth/login"
import { useLockedFiles } from "../auth/use-locked-files"
import { CodeBody } from "../code/code-block"
import { CodePreview } from "../ui/code-preview"
import { Icon } from "../ui/icon"

function OpenAfterLogin({ source }: { source: string }) {
  const api = useCodePreviewContext()?.api
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!takeLoginReturn(source)) return
    api?.setOpen(true)
    ref.current?.parentElement?.scrollIntoView({ block: "center" })
  }, [source])

  return <span ref={ref} hidden />
}

function CopyButton({ ready }: { ready: boolean }) {
  const api = useCodePreviewContext()?.api

  const openInstead = (event: MouseEvent) => {
    if (ready) return
    event.stopPropagation()
    api?.setOpen(true)
  }

  return (
    <CodePreview.CopyTrigger onClickCapture={openInstead}>
      <Icon name="copy" data-icon="copy" />
      <Icon name="check" data-icon="check" />
      Copy
    </CodePreview.CopyTrigger>
  )
}

interface DemoShellProps {
  source?: string | undefined
  code?: string | undefined
  body?: ReactNode
  children: ReactNode
}

export function DemoShell({ source, code, body, children }: DemoShellProps) {
  const [open, setOpen] = useState(false)
  const { status, files, retry } = useLockedFiles(source, open)
  const file = files?.[0]

  return (
    <CodePreview.Root
      className="not-prose"
      code={source ? file?.code.trimEnd() : code}
      onOpenChange={(details) => setOpen(details.open)}
      my="6"
    >
      {source && <OpenAfterLogin source={source} />}
      <CodePreview.Stage>
        <CodePreview.Preview
          display="flex"
          flexWrap="wrap"
          alignItems="center"
          justifyContent="center"
          gap="3"
          minH="48"
          position="relative"
        >
          {children}
        </CodePreview.Preview>
        <CodePreview.Resizer>
          <Icon name="grip-vertical" />
        </CodePreview.Resizer>
      </CodePreview.Stage>
      <CodePreview.Toolbar>
        <CodePreview.Trigger>
          Code
          <Icon name="chevron-down" />
        </CodePreview.Trigger>
        <CodePreview.ThemeTrigger>
          <Icon name="moon" data-icon="moon" />
          <Icon name="sun" data-icon="sun" />
        </CodePreview.ThemeTrigger>
        <CodePreview.DirTrigger>
          <Icon name="text-direction" />
        </CodePreview.DirTrigger>
        <CopyButton ready={!source || Boolean(file)} />
      </CodePreview.Toolbar>
      <CodePreview.Content>
        {body}
        {file && <CodeBody code={file.code} lang={file.lang} />}
        {source && open && status !== "ready" && <CodeLock source={source} status={status} onRetry={retry} />}
      </CodePreview.Content>
    </CodePreview.Root>
  )
}
