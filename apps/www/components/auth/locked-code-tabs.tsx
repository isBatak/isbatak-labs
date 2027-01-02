"use client"

import { useEffect, useRef, useState } from "react"

import { CodeBody, CodeFrame } from "../code/code-block"
import { CodeTabs } from "../code/code-tabs"
import { CodeLock } from "./code-lock"
import { takeLoginReturn } from "./login"
import { useLockedFiles } from "./use-locked-files"

interface LockedCodeTabsProps {
  source: string
  scrollable?: boolean
  flush?: boolean
}

export function LockedCodeTabs({ source, scrollable, flush }: LockedCodeTabsProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const { status, files, retry } = useLockedFiles(source, visible)

  useEffect(() => {
    const element = ref.current
    if (!element || visible) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      takeLoginReturn(source)
      setVisible(true)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [source, visible])

  if (status === "ready") {
    return (
      <CodeTabs
        key={source}
        files={files.map((file) => ({
          ...file,
          body: <CodeBody code={file.code} lang={file.lang} scrollable={scrollable} />,
        }))}
      />
    )
  }

  const lock = (
    <div ref={ref}>
      <CodeLock source={source} status={status} onRetry={retry} />
    </div>
  )

  return flush ? lock : <CodeFrame>{lock}</CodeFrame>
}
