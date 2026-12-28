import { createParts, definePrimitive, eachPresence } from "@isbatak/ark-kit/vue"
import { createAnatomy } from "@zag-js/utils/anatomy"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { swap } from "@isbatak/panda-ds/recipes"

interface SwapOwnProps {
  /** Whether the `on` indicator shows. */
  swap?: boolean | undefined
}

interface SwapIndicatorOwnProps {
  /** The state this indicator shows for. */
  type: "on" | "off"
}

const anatomy = createAnatomy("swap").parts("root", "indicator")
const parts = anatomy.build()

const primitive = definePrimitive({
  anatomy,
  props: ["swap"],
  create: () => ({
    connect: <T extends PropTypes>({ swap = false }: SwapOwnProps, normalize: NormalizeProps<T>) => ({
      swap,
      getRootProps: () =>
        normalize.element({
          ...parts.root.attrs(""),
          "data-swap": swap ? "on" : "off",
          style: { display: "inline-grid" },
        }),
      getIndicatorProps: ({ type }: SwapIndicatorOwnProps) =>
        normalize.element({
          ...parts.indicator.attrs(""),
          "data-type": type,
          style: { gridArea: "1 / 1", display: "inline-flex" },
        }),
    }),
  }),
})

const Swap = createParts(
  primitive,
  { root: { tag: "span", booleans: ["swap"] }, indicator: { tag: "span", props: ["type"] } },
  [
    eachPresence({
      part: "indicator",
      present: (api, own) => api.swap === (own.type === "on"),
      skipAnimationOnMount: true,
    }),
  ],
)

const { withProvider, withContext } = createSlotRecipeContext(swap)

export const SwapRoot = withProvider(Swap.Root, "root")
export type SwapRootProps = ComponentProps<typeof SwapRoot>

export const SwapRootProvider = withProvider(Swap.RootProvider, "root")
export type SwapRootProviderProps = ComponentProps<typeof SwapRootProvider>

export const SwapIndicator = withContext(Swap.Indicator, "indicator")
export type SwapIndicatorProps = ComponentProps<typeof SwapIndicator>

export const useSwap = Swap.useMachine
export const useSwapContext = Swap.useContext
export type UseSwapProps = NonNullable<Parameters<typeof useSwap>[0]>
export type UseSwapReturn = ReturnType<typeof useSwap>
