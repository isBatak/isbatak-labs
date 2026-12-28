"use client"

import { createParts, definePrimitive, locale } from "@isbatak/ark-kit/react"
import { anatomy, itemProps, props } from "@isbatak/zag-masonry"
import type { ComponentProps } from "react"
import { connect, machine } from "../machine"

const parts = createParts(
  definePrimitive({ anatomy, machine, connect, props, itemProps }),
  { root: "div", item: "div" },
  [locale],
)

export const MasonryRoot = parts.Root
export type MasonryRootProps = ComponentProps<typeof MasonryRoot>

export const MasonryRootProvider = parts.RootProvider
export type MasonryRootProviderProps = ComponentProps<typeof MasonryRootProvider>

export const MasonryItem = parts.Item
export type MasonryItemProps = ComponentProps<typeof MasonryItem>

export const MasonryContext = parts.Context
export type MasonryContextProps = ComponentProps<typeof MasonryContext>

export const useMasonry = parts.useMachine
export type UseMasonryProps = NonNullable<Parameters<typeof useMasonry>[0]>
export type UseMasonryReturn = ReturnType<typeof useMasonry>

export const useMasonryContext = parts.useContext
