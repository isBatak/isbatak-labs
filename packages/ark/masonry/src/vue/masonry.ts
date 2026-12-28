import { createParts, definePrimitive, locale } from "@isbatak/ark-kit/vue"
import { anatomy, itemProps, props } from "@isbatak/zag-masonry"
import { connect, machine } from "../machine"

const parts = createParts(
  definePrimitive({ anatomy, machine, connect, props, itemProps }),
  { root: { tag: "div", booleans: ["sequential"] }, item: "div" },
  [locale],
)

export const MasonryRoot = parts.Root
export type MasonryRootProps = InstanceType<typeof MasonryRoot>["$props"]

export const MasonryRootProvider = parts.RootProvider
export type MasonryRootProviderProps = InstanceType<typeof MasonryRootProvider>["$props"]

export const MasonryItem = parts.Item
export type MasonryItemProps = InstanceType<typeof MasonryItem>["$props"]

export const MasonryContext = parts.Context
export type MasonryContextProps = InstanceType<typeof MasonryContext>["$props"]

export const useMasonry = parts.useMachine
export type UseMasonryProps = NonNullable<Parameters<typeof useMasonry>[0]>
export type UseMasonryReturn = ReturnType<typeof useMasonry>

export const useMasonryContext = parts.useContext
