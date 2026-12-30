import type { ComponentProps } from "svelte"
import { Meter } from "./meter-parts"

export const MeterContext = Meter.Context
export type MeterContextProps = ComponentProps<typeof Meter.Context>

export const useMeter = Meter.useMachine
export const useMeterContext = Meter.useContext
export type UseMeterProps = Exclude<Parameters<typeof useMeter>[0], () => unknown>
export type UseMeterReturn = ReturnType<typeof useMeter>
