"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/number-flow"
import { type ComponentProps } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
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

export type NumberFlowRootProps = ComponentProps<typeof StyledNumberFlowRoot>

/** Renders the number unless you pass your own parts. */
export function NumberFlowRoot({ children, ...props }: NumberFlowRootProps) {
  return <StyledNumberFlowRoot {...props}>{children ?? <NumberFlowSegments />}</StyledNumberFlowRoot>
}

const StyledNumberFlowRootProvider = withProvider(NumberFlow.RootProvider, "root")

export type NumberFlowRootProviderProps = ComponentProps<typeof StyledNumberFlowRootProvider>

/** Renders the number unless you pass your own parts. */
export function NumberFlowRootProvider({ children, ...props }: NumberFlowRootProviderProps) {
  return <StyledNumberFlowRootProvider {...props}>{children ?? <NumberFlowSegments />}</StyledNumberFlowRootProvider>
}

function DefaultValueText({ children, ...props }: ComponentProps<typeof NumberFlow.ValueText>) {
  const { api } = NumberFlow.useContext()!
  return <NumberFlow.ValueText {...props}>{children ?? api.announcedValueText}</NumberFlow.ValueText>
}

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
export function NumberFlowSegments() {
  const { api } = NumberFlow.useContext()!
  return (
    <>
      <NumberFlowValueText />
      {api.segments.map((segment) =>
        segment.kind === "digit" ? (
          <NumberFlowDigit key={segment.key} segment={segment}>
            <NumberFlowDigitTrack segment={segment}>
              {api.digitCells.map((cell) => (
                <NumberFlowDigitCell key={cell.index} segment={segment} cell={cell}>
                  {cell.glyph}
                </NumberFlowDigitCell>
              ))}
            </NumberFlowDigitTrack>
          </NumberFlowDigit>
        ) : (
          <NumberFlowSymbol key={segment.key} segment={segment}>
            {segment.value}
          </NumberFlowSymbol>
        ),
      )}
    </>
  )
}

export const NumberFlowContext = NumberFlow.Context
export type NumberFlowContextProps = ComponentProps<typeof NumberFlowContext>

export const useNumberFlow = NumberFlow.useMachine
export const useNumberFlowContext = NumberFlow.useContext
export type UseNumberFlowProps = NonNullable<Parameters<typeof useNumberFlow>[0]>
export type UseNumberFlowReturn = ReturnType<typeof useNumberFlow>
