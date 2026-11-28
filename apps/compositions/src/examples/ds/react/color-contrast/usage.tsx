"use client"

import { Box } from "@isbatak/react-ui/box"
import { Grid } from "@isbatak/react-ui/grid"
import { Stack } from "@isbatak/react-ui/stack"
import { Text } from "@isbatak/react-ui/text"
import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { token } from "styled-system/tokens"
import type { Token } from "styled-system/types/tokens"

type Rgb = [number, number, number]

interface Reading {
  fg: { ratio: number; lc: number }
  muted: { ratio: number; lc: number }
  surface: number
}

let canvas: CanvasRenderingContext2D | null = null

function composite(surface: string, fill: string): Rgb {
  canvas ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!canvas) return [0, 0, 0]
  canvas.clearRect(0, 0, 1, 1)
  canvas.fillStyle = surface
  canvas.fillRect(0, 0, 1, 1)
  canvas.fillStyle = fill
  canvas.fillRect(0, 0, 1, 1)
  const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}

function luminance([r, g, b]: Rgb) {
  const channel = (c: number) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function wcag(a: Rgb, b: Rgb) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function apca(text: Rgb, background: Rgb) {
  const y = ([r, g, b]: Rgb) =>
    0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4 + 0.072175 * (b / 255) ** 2.4
  const clamp = (v: number) => (v > 0.022 ? v : v + (0.022 - v) ** 1.414)
  const yt = clamp(y(text))
  const yb = clamp(y(background))
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14
    return s < 0.1 ? 0 : (s - 0.027) * 100
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14
  return s > -0.1 ? 0 : (s + 0.027) * 100
}

function Score({
  label,
  ratio,
  lc,
  minRatio,
  minLc,
}: {
  label: string
  ratio: number
  lc: number
  minRatio: number
  minLc: number
}) {
  const pass = ratio >= minRatio && Math.abs(lc) >= minLc
  return (
    <Text textStyle="2xs" fontFamily="mono" color={pass ? "fg.muted" : "fg.error"}>
      {label} {ratio.toFixed(1)} · Lc {Math.abs(lc).toFixed(0)}
    </Text>
  )
}

function Swatch({ path, label }: { path: Token; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const fgRef = useRef<HTMLParagraphElement>(null)
  const mutedRef = useRef<HTMLParagraphElement>(null)
  const [reading, setReading] = useState<Reading | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    const row = element?.parentElement
    if (!element || !row || !fgRef.current || !mutedRef.current) return
    const surface = getComputedStyle(row).backgroundColor
    const box = composite(surface, getComputedStyle(element).backgroundColor)
    const base = composite(surface, "transparent")
    const fg = composite(getComputedStyle(fgRef.current).color, "transparent")
    const muted = composite(getComputedStyle(mutedRef.current).color, "transparent")
    setReading({
      fg: { ratio: wcag(fg, box), lc: apca(fg, box) },
      muted: { ratio: wcag(muted, box), lc: apca(muted, box) },
      surface: wcag(box, base),
    })
  }, [])

  return (
    <Stack ref={ref} style={{ background: token.var(path) }} gap="0.5" p="2" rounded="l2" minW="0">
      <Text textStyle="xs" fontFamily="mono" color="fg.subtle">
        {label}
      </Text>
      <Text textStyle="sm">
        <Text as="span" ref={fgRef} color="fg">
          Aa
        </Text>{" "}
        <Text as="span" ref={mutedRef} color="fg.muted">
          Aa
        </Text>
      </Text>
      {reading && (
        <>
          <Score label="fg" ratio={reading.fg.ratio} lc={reading.fg.lc} minRatio={4.5} minLc={75} />
          <Score label="muted" ratio={reading.muted.ratio} lc={reading.muted.lc} minRatio={4.5} minLc={60} />
          <Text textStyle="2xs" fontFamily="mono" color={reading.surface >= 1.1 ? "fg.muted" : "fg.error"}>
            edge {reading.surface.toFixed(2)}
          </Text>
        </>
      )}
    </Stack>
  )
}

function Row({ surface, label, children }: { surface: Token; label: string; children: ReactNode }) {
  return (
    <>
      <Text textStyle="xs" fontFamily="mono" color="fg.muted" alignSelf="center">
        {label}
      </Text>
      <Grid
        style={{ background: token.var(surface) }}
        gridTemplateColumns="repeat(6, minmax(0, 1fr))"
        gap="2"
        p="2"
        rounded="l3"
      >
        {children}
      </Grid>
    </>
  )
}

function Fills() {
  return (
    <>
      <Swatch path="colors.gray.subtle" label="subtle" />
      <Swatch path="colors.gray.muted" label="muted" />
      <Swatch path="colors.gray.emphasized" label="emphasized" />
      <Swatch path="colors.gray.subtle.alpha" label="subtle.alpha" />
      <Swatch path="colors.gray.muted.alpha" label="muted.alpha" />
      <Swatch path="colors.gray.emphasized.alpha" label="emphasized.alpha" />
    </>
  )
}

function Panel({ mode }: { mode: "light" | "dark" }) {
  return (
    <Box className={mode} colorPalette="gray" bg="bg" color="fg" p="4" rounded="l3">
      <Grid gridTemplateColumns="max-content 1fr" gap="2" alignItems="stretch">
        <Row surface="colors.bg" label="bg">
          <Fills />
        </Row>
        <Row surface="colors.bg.sunken" label="bg.sunken">
          <Fills />
        </Row>
        <Row surface="colors.bg.subtle" label="bg.subtle">
          <Fills />
        </Row>
        <Row surface="colors.bg.muted" label="bg.muted">
          <Fills />
        </Row>
        <Row surface="colors.bg.panel" label="bg.panel">
          <Fills />
        </Row>
        <Row surface="colors.bg.emphasized" label="bg.emphasized">
          <Fills />
        </Row>
      </Grid>
    </Box>
  )
}

export function ColorContrastDemo() {
  return (
    <Stack gap="4" w="full">
      <Panel mode="light" />
      <Panel mode="dark" />
    </Stack>
  )
}
