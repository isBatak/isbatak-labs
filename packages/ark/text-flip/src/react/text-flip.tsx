"use client"

import { createParts, definePrimitive, environment } from "@isbatak/ark-kit/react"
import * as textFlip from "@isbatak/zag-text-flip"
import type { Machine } from "@zag-js/core"
import type { ComponentProps } from "react"

const primitive = definePrimitive({
  ...textFlip,
  machine: textFlip.machine as unknown as Machine<textFlip.Schema>,
})

const parts = createParts(primitive, { root: "span", item: "span" }, [environment])

export const TextFlipRoot = parts.Root
export type TextFlipRootProps = ComponentProps<typeof TextFlipRoot>

export const TextFlipRootProvider = parts.RootProvider
export type TextFlipRootProviderProps = ComponentProps<typeof TextFlipRootProvider>

export const TextFlipItem = parts.Item
export type TextFlipItemProps = ComponentProps<typeof TextFlipItem>

export const TextFlipContext = parts.Context
export type TextFlipContextProps = ComponentProps<typeof TextFlipContext>

export const useTextFlip = parts.useMachine
export type UseTextFlipProps = NonNullable<Parameters<typeof useTextFlip>[0]>
export type UseTextFlipReturn = ReturnType<typeof useTextFlip>

export const useTextFlipContext = parts.useContext
