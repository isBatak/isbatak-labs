import { useCallback, useRef } from "react"

export function useEvent<T extends (...args: any[]) => any>(callback: T | undefined): T {
  const latest = useRef(callback)
  latest.current = callback
  return useCallback((...args: any[]) => latest.current?.(...args), []) as T
}
