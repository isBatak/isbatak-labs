"use client"

import { Portal } from "@isbatak/react-ui/portal"
import { Button } from "@isbatak/react-ui/button"
import { Tooltip } from "@isbatak/react-ui/tooltip"
import { Tour, useTour } from "@isbatak/react-ui/tour"
import { type ReactNode, useEffect } from "react"

import { Hint } from "../ui/hint"

const dismiss: Tour.StepAction = { label: "Got it", action: "dismiss" }

export function FrameworkHint({ children }: { children: ReactNode }) {
  const tour = useTour({
    steps: [
      {
        id: "framework-picker",
        type: "tooltip",
        target: () => document.querySelector<HTMLElement>("[data-framework-picker]"),
        title: "Pick your framework",
        description:
          "Switch between React, Vue, Svelte, Solid, Preact, Lit and vanilla JS. The preview, code and install steps follow your pick.",
        placement: "bottom-start",
        arrow: true,
        actions: [dismiss],
      },
    ],
  })

  useEffect(() => {
    if (!tour.api.open) return
    const { style } = document.documentElement
    const { overflow, scrollbarGutter } = style
    style.overflow = "hidden"
    style.scrollbarGutter = "stable"
    return () => {
      style.overflow = overflow
      style.scrollbarGutter = scrollbarGutter
    }
  }, [tour.api.open])

  return (
    <>
      <Hint.Root>
        <Tooltip.Root openDelay={200} positioning={{ placement: "top" }} lazyMount unmountOnExit>
          <Tooltip.Trigger asChild>
            <Hint.Trigger onClick={() => tour.api.start()}>
              {children}
              <Hint.Icon name="focus" />
            </Hint.Trigger>
          </Tooltip.Trigger>
          <Portal>
            <Tooltip.Positioner>
              <Tooltip.Content>Show me where</Tooltip.Content>
            </Tooltip.Positioner>
          </Portal>
        </Tooltip.Root>
      </Hint.Root>
      <Tour.Root tour={tour} lazyMount unmountOnExit>
        <Portal>
          <Tour.Backdrop />
          <Tour.Spotlight />
          <Tour.Positioner>
            <Tour.Content>
              <Tour.Arrow>
                <Tour.ArrowTip />
              </Tour.Arrow>
              <Tour.Title />
              <Tour.Description />
              <Tour.Control>
                <Tour.ActionTrigger action={dismiss} aria-label={dismiss.label} asChild>
                  <Button size="xs">{dismiss.label}</Button>
                </Tour.ActionTrigger>
              </Tour.Control>
            </Tour.Content>
          </Tour.Positioner>
        </Portal>
      </Tour.Root>
    </>
  )
}
