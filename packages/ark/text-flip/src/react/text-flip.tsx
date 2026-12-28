"use client"

import { createParts, environment } from "@isbatak/ark-kit/react"
import * as textFlip from "@isbatak/zag-text-flip"
import type { ComponentProps } from "react"

const parts = createParts(textFlip, { root: "span", item: "span" }, [environment])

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
