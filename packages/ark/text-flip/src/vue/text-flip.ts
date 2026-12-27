import { createParts, definePrimitive, environment } from "@isbatak/ark-kit/vue"
import * as textFlip from "@isbatak/zag-text-flip"
import type { Machine } from "@zag-js/core"

const primitive = definePrimitive({
  ...textFlip,
  machine: textFlip.machine as unknown as Machine<textFlip.Schema>,
})

const parts = createParts(primitive, { root: { tag: "span", booleans: ["autoplay"] }, item: "span" }, [environment])

export const TextFlipRoot = parts.Root
export type TextFlipRootProps = InstanceType<typeof TextFlipRoot>["$props"]

export const TextFlipRootProvider = parts.RootProvider
export type TextFlipRootProviderProps = InstanceType<typeof TextFlipRootProvider>["$props"]

export const TextFlipItem = parts.Item
export type TextFlipItemProps = InstanceType<typeof TextFlipItem>["$props"]

export const TextFlipContext = parts.Context
export type TextFlipContextProps = InstanceType<typeof TextFlipContext>["$props"]

export const useTextFlip = parts.useMachine
export type UseTextFlipProps = NonNullable<Parameters<typeof useTextFlip>[0]>
export type UseTextFlipReturn = ReturnType<typeof useTextFlip>

export const useTextFlipContext = parts.useContext
