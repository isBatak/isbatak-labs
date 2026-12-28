import { createParts, defineTrait, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/toc"
import type { ComponentProps } from "@solidjs/web"
import { createEffect, createSignal, onSettled, Show } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { toc } from "@isbatak/panda-ds/recipes"

import { type Track, measureTrack, watchScrollDirection } from "./toc-track-measure"

const markEveryVisible = defineTrait({ name: "markEveryVisible", useInput: () => () => ({ multiple: true }) })

const Toc = createParts(
  machine,
  {
    root: "div",
    title: "h2",
    list: "ul",
    item: { tag: "li", scope: true },
    link: { tag: "a", from: "item" },
    indicator: "div",
  },
  [locale, environment, markEveryVisible],
)

const { withProvider, withContext } = createSlotRecipeContext(toc)

export const TocRoot = withProvider(Toc.Root, "root")
export type TocRootProps = ComponentProps<typeof TocRoot>

export const TocTitle = withContext(Toc.Title, "title")
export type TocTitleProps = ComponentProps<typeof TocTitle>

export const TocList = withContext(Toc.List, "list")
export type TocListProps = ComponentProps<typeof TocList>

export const TocItem = withContext(Toc.Item, "item")
export type TocItemProps = ComponentProps<typeof TocItem>

export const TocLink = withContext(Toc.Link, "link")
export type TocLinkProps = ComponentProps<typeof TocLink>

export const TocIndicator = withContext(Toc.Indicator, "indicator")
export type TocIndicatorProps = ComponentProps<typeof TocIndicator>

export const TocContext = Toc.Context
export type TocContextProps = ComponentProps<typeof Toc.Context>

const TrackSvg = withContext("svg", "track")

export interface TocTrackProps {
  scrollEl?: () => HTMLElement | null
}

export function TocTrack(props: TocTrackProps) {
  let svgEl: SVGSVGElement | undefined
  const [track, setTrack] = createSignal<Track | null>(null)
  const [direction, setDirection] = createSignal<"up" | "down">("down")
  const [listEl, setListEl] = createSignal<HTMLElement | null>(null)
  const { api } = useTocContext()!
  const edge = () => {
    const ids = api().activeIds
    return direction() === "up" ? ids[0] : ids[ids.length - 1]
  }

  onSettled(() => {
    const list = svgEl?.parentElement
    if (!list) return
    setListEl(list)
    const update = () => setTrack(measureTrack(list))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(list)
    const stopScroll = watchScrollDirection(props.scrollEl, setDirection)
    return () => {
      observer.disconnect()
      stopScroll()
    }
  })

  createEffect(
    () => {
      const id = edge()
      return { list: listEl(), direction: direction(), x: (id && track()?.x[id]) ?? 1 }
    },
    ({ list, direction, x }) => {
      if (!list) return
      list.dataset.scrollDirection = direction
      list.style.setProperty("--toc-dot-x", `${x}px`)
    },
  )

  const viewBox = () => {
    const current = track()
    return current ? `0 0 ${current.width} ${current.height}` : undefined
  }
  const size = () => {
    const current = track()
    return current ? { width: `${current.width}px`, height: `${current.height}px` } : undefined
  }

  return (
    <>
      <TrackSvg ref={(el: SVGSVGElement) => (svgEl = el)} aria-hidden="true" viewBox={viewBox()} style={size()}>
        <Show when={track()}>{(current) => <path d={current().path} />}</Show>
      </TrackSvg>
      <TrackSvg aria-hidden="true" data-active="" viewBox={viewBox()} style={size()}>
        <Show when={track()}>{(current) => <path d={current().path} />}</Show>
      </TrackSvg>
    </>
  )
}

export const useToc = Toc.useMachine
export const useTocContext = Toc.useContext
export type UseTocProps = NonNullable<Parameters<typeof useToc>[0]>
export type UseTocReturn = ReturnType<typeof useToc>
