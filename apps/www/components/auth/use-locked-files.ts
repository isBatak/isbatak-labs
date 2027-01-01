"use client"

import { useEffect, useState } from "react"

import type { LockedFile } from "./locked-source"

export type LockedState =
  | { status: "loading" | "locked" | "error"; files?: undefined }
  | { status: "ready"; files: LockedFile[] }

const ready = new Map<string, LockedState>()

async function fetchFiles(source: string): Promise<LockedState> {
  const cached = ready.get(source)
  if (cached) return cached
  const response = await fetch(`/api/code/${source}`).catch(() => undefined)
  if (response?.status === 401) return { status: "locked" }
  if (!response?.ok) return { status: "error" }
  const state: LockedState = { status: "ready", files: await response.json() }
  ready.set(source, state)
  return state
}

export function useLockedFiles(source: string | undefined, enabled: boolean) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; state: LockedState }>()
  const key = `${source}#${attempt}`

  useEffect(() => {
    if (!source || !enabled) return
    let cancelled = false
    fetchFiles(source).then((state) => {
      if (!cancelled) setResult({ key, state })
    })
    return () => {
      cancelled = true
    }
  }, [source, enabled, key])

  const state: LockedState = result?.key === key ? result.state : { status: "loading" }
  return { ...state, retry: () => setAttempt((current) => current + 1) }
}
