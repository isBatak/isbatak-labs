"use client"

import { createParts, environment, locale, presence } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/popover"

export const Popover = createParts(
  machine,
  {
    trigger: { tag: "button", props: ["value"] },
    indicator: "div",
    anchor: "div",
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
    title: "div",
    description: "div",
    closeTrigger: "button",
  },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)

export const usePopover = Popover.useMachine
export const usePopoverContext = Popover.useContext
export type UsePopoverProps = NonNullable<Parameters<typeof usePopover>[0]>
export type UsePopoverReturn = ReturnType<typeof usePopover>
