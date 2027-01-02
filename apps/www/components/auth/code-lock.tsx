"use client"

import { Button } from "@isbatak/react-ui/button"
import { EmptyState } from "@isbatak/react-ui/empty-state"
import { useState } from "react"
import { styled } from "styled-system/jsx"

import { Icon } from "../ui/icon"
import { GoogleLogo } from "./google-logo"
import { logIn } from "./login"
import type { LockedState } from "./use-locked-files"

const Lock = styled("div", {
  base: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    minH: "80",
    overflow: "hidden",
    fontFamily: "body",
  },
})

const Lines = styled("div", {
  base: {
    position: "absolute",
    inset: "0",
    display: "flex",
    flexDirection: "column",
    gap: "4",
    p: "6",
    filter: "blur(4px)",
    maskImage: "radial-gradient(ellipse at center, transparent 30%, black 80%)",
    pointerEvents: "none",
    userSelect: "none",
  },
})

const Line = styled("span", {
  base: {
    display: "block",
    flexShrink: "0",
    h: "2.5",
    borderRadius: "full",
    bg: "gray.muted.alpha",
  },
})

const LockBadge = styled("span", {
  base: {
    display: "grid",
    placeItems: "center",
    boxSize: "10",
    borderWidth: "1px",
    borderRadius: "full",
    bg: "gray.muted.alpha",
    color: "fg",
  },
})

function BlurredLines() {
  return (
    <Lines aria-hidden>
      <Line style={{ width: "34%" }} />
      <Line style={{ width: "56%", marginInlineStart: "6%" }} />
      <Line style={{ width: "45%", marginInlineStart: "12%" }} />
      <Line style={{ width: "70%" }} />
      <Line style={{ width: "40%", marginInlineStart: "6%" }} />
      <Line style={{ width: "62%", marginInlineStart: "12%" }} />
      <Line style={{ width: "51%", marginInlineStart: "18%" }} />
      <Line style={{ width: "66%", marginInlineStart: "12%" }} />
      <Line style={{ width: "28%", marginInlineStart: "6%" }} />
      <Line style={{ width: "48%" }} />
      <Line style={{ width: "36%", marginInlineStart: "6%" }} />
      <Line style={{ width: "58%", marginInlineStart: "12%" }} />
    </Lines>
  )
}

interface CodeLockProps {
  source: string
  status: Exclude<LockedState["status"], "ready">
  onRetry: () => void
}

export function CodeLock({ source, status, onRetry }: CodeLockProps) {
  const [login, setLogin] = useState<"idle" | "pending" | "failed">("idle")

  const startLogin = async () => {
    setLogin("pending")
    if (!(await logIn(source))) setLogin("failed")
  }

  return (
    <Lock className="not-prose" aria-busy={status === "loading"}>
      <BlurredLines />
      {status === "locked" && (
        <EmptyState.Root size="sm" position="relative">
          <EmptyState.Content>
            <EmptyState.Indicator>
              <LockBadge>
                <Icon name="lock" size="sm" />
              </LockBadge>
            </EmptyState.Indicator>
            <EmptyState.Title>Log in to see the code</EmptyState.Title>
            <EmptyState.Description>Free with a Google account.</EmptyState.Description>
            <Button variant="outline" size="sm" bg="bg" disabled={login === "pending"} onClick={startLogin}>
              <GoogleLogo />
              Continue with Google
            </Button>
            {login === "failed" && (
              <styled.p role="alert" textStyle="sm" color="fg.error">
                Google login didn&apos;t start. Try again.
              </styled.p>
            )}
          </EmptyState.Content>
        </EmptyState.Root>
      )}
      {status === "error" && (
        <EmptyState.Root size="sm" position="relative">
          <EmptyState.Content>
            <EmptyState.Title>The code didn&apos;t load</EmptyState.Title>
            <EmptyState.Description>Check your connection and try again.</EmptyState.Description>
            <Button variant="outline" size="sm" bg="bg" onClick={onRetry}>
              <Icon name="refresh" />
              Try again
            </Button>
          </EmptyState.Content>
        </EmptyState.Root>
      )}
    </Lock>
  )
}
