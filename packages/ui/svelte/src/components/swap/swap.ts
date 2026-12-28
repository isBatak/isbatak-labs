import { Swap } from "./swap-parts"

export { default as SwapRoot, type SwapRootProps } from "./swap-root.svelte"
export { default as SwapRootProvider, type SwapRootProviderProps } from "./swap-root-provider.svelte"
export { default as SwapIndicator, type SwapIndicatorProps } from "./swap-indicator.svelte"

export const useSwap = Swap.useMachine
export const useSwapContext = Swap.useContext
export type UseSwapProps = Exclude<Parameters<typeof useSwap>[0], () => unknown>
export type UseSwapReturn = ReturnType<typeof useSwap>
