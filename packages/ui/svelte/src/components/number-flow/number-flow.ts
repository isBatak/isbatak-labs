import type { ComponentProps } from "svelte"
import { NumberFlow } from "./number-flow-parts"

export const NumberFlowContext = NumberFlow.Context
export type NumberFlowContextProps = ComponentProps<typeof NumberFlow.Context>

export const useNumberFlow = NumberFlow.useMachine
export const useNumberFlowContext = NumberFlow.useContext
export type UseNumberFlowProps = Exclude<Parameters<typeof useNumberFlow>[0], () => unknown>
export type UseNumberFlowReturn = ReturnType<typeof useNumberFlow>
