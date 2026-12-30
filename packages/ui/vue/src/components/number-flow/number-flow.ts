import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/number-flow"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { numberFlow } from "@isbatak/panda-ds/recipes"

const NumberFlow = createParts(
  machine,
  {
    root: "span",
    valueText: "span",
    symbol: { tag: "span", props: ["segment"] },
    digit: { tag: "span", props: ["segment"] },
    digitTrack: { tag: "span", props: ["segment"] },
    digitCell: { tag: "span", props: ["segment", "cell"] },
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(numberFlow)

const StyledNumberFlowRoot = withProvider(NumberFlow.Root, "root")

/** Renders the number unless you pass your own parts. */
export const NumberFlowRoot = defineComponent({
  name: "NumberFlowRoot",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => h(StyledNumberFlowRoot as Component, attrs, () => slots.default?.() ?? h(NumberFlowSegments))
  },
}) as unknown as typeof StyledNumberFlowRoot
export type NumberFlowRootProps = ComponentProps<typeof NumberFlowRoot>

const StyledNumberFlowRootProvider = withProvider(NumberFlow.RootProvider, "root")

/** Renders the number unless you pass your own parts. */
export const NumberFlowRootProvider = defineComponent({
  name: "NumberFlowRootProvider",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () => h(StyledNumberFlowRootProvider as Component, attrs, () => slots.default?.() ?? h(NumberFlowSegments))
  },
}) as unknown as typeof StyledNumberFlowRootProvider
export type NumberFlowRootProviderProps = ComponentProps<typeof NumberFlowRootProvider>

const DefaultValueText = defineComponent({
  name: "NumberFlowDefaultValueText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = NumberFlow.useContext()!
    return () => h(NumberFlow.ValueText as Component, attrs, () => slots.default?.() ?? api.value.announcedValueText)
  },
}) as unknown as typeof NumberFlow.ValueText

export const NumberFlowValueText = withContext(DefaultValueText, "valueText")
export type NumberFlowValueTextProps = ComponentProps<typeof NumberFlowValueText>

export const NumberFlowSymbol = withContext(NumberFlow.Symbol, "symbol")
export type NumberFlowSymbolProps = ComponentProps<typeof NumberFlowSymbol>

export const NumberFlowDigit = withContext(NumberFlow.Digit, "digit")
export type NumberFlowDigitProps = ComponentProps<typeof NumberFlowDigit>

export const NumberFlowDigitTrack = withContext(NumberFlow.DigitTrack, "digitTrack")
export type NumberFlowDigitTrackProps = ComponentProps<typeof NumberFlowDigitTrack>

export const NumberFlowDigitCell = withContext(NumberFlow.DigitCell, "digitCell")
export type NumberFlowDigitCellProps = ComponentProps<typeof NumberFlowDigitCell>

/** Renders the digits and symbols of the number, and its text for screen readers. */
export const NumberFlowSegments = defineComponent({
  name: "NumberFlowSegments",
  setup() {
    const { api } = NumberFlow.useContext()!
    const renderSegment = (segment: machine.Segment) =>
      segment.kind === "digit"
        ? h(NumberFlowDigit as Component, { key: segment.key, segment }, () =>
            h(NumberFlowDigitTrack as Component, { segment }, () =>
              api.value.digitCells.map((cell) =>
                h(NumberFlowDigitCell as Component, { key: cell.index, segment, cell }, () => cell.glyph),
              ),
            ),
          )
        : h(NumberFlowSymbol as Component, { key: segment.key, segment }, () => segment.value)
    return () => [h(NumberFlowValueText as Component, { key: "value-text" }), ...api.value.segments.map(renderSegment)]
  },
})

export const NumberFlowContext = NumberFlow.Context
export type NumberFlowContextProps = ComponentProps<typeof NumberFlowContext>

export const useNumberFlow = NumberFlow.useMachine
export const useNumberFlowContext = NumberFlow.useContext
export type UseNumberFlowProps = NonNullable<Parameters<typeof useNumberFlow>[0]>
export type UseNumberFlowReturn = ReturnType<typeof useNumberFlow>
