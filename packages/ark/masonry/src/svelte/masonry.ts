import { createParts, definePrimitive, locale } from "@isbatak/ark-kit/svelte"
import { anatomy, itemProps, props } from "@isbatak/zag-masonry"
import { connect, machine } from "../machine.js"
import type { ComponentProps } from "svelte"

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
export type UseMasonryProps = Exclude<Parameters<typeof useMasonry>[0], () => unknown>
export type UseMasonryReturn = ReturnType<typeof useMasonry>

export const useMasonryContext = parts.useContext
