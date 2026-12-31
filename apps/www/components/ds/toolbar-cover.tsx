"use client"

import { useTheme } from "next-themes"
import { useEffect, useRef } from "react"
import { styled } from "styled-system/jsx"

const BOUNCE_BACK_MS = 400

const Cover = styled("div", {
  base: {
    display: { lg: "none" },
    position: "sticky",
    top: "calc(100dvh - {spacing.2})",
    flexShrink: "0",
    h: "2",
    mx: "-2",
    mb: "-2",
    bg: "bg.shell",
    zIndex: "docked",
    pointerEvents: "none",
    "&[data-pulling], &[data-at-end]": { visibility: "hidden" },
  },
})

export function ToolbarCover() {
  const { resolvedTheme } = useTheme()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let startY = 0
    let settleTimer: number | undefined
    const setPulling = (pulling: boolean) => ref.current?.toggleAttribute("data-pulling", pulling)

    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    const onTouchStart = (event: TouchEvent) => {
      window.clearTimeout(settleTimer)
      startY = event.touches[0].clientY
    }
    const onTouchMove = (event: TouchEvent) => {
      setPulling(window.scrollY <= 0 && event.touches[0].clientY > startY)
    }
    const onTouchEnd = () => {
      settleTimer = window.setTimeout(() => setPulling(false), BOUNCE_BACK_MS)
    }

    const onScroll = () => {
      const { scrollHeight } = document.documentElement
      ref.current?.toggleAttribute("data-at-end", window.scrollY + window.innerHeight >= scrollHeight - 1)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, options)
    window.addEventListener("resize", onScroll, options)
    window.addEventListener("touchstart", onTouchStart, options)
    window.addEventListener("touchmove", onTouchMove, options)
    window.addEventListener("touchend", onTouchEnd, options)
    window.addEventListener("touchcancel", onTouchEnd, options)
    return () => {
      controller.abort()
      window.clearTimeout(settleTimer)
    }
  }, [resolvedTheme])

  return <Cover key={resolvedTheme} ref={ref} aria-hidden />
}
