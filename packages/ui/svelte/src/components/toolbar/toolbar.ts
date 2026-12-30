import type { ComponentProps } from "svelte"
import { Toolbar } from "./toolbar-parts"

export const ToolbarContext = Toolbar.Context
export type ToolbarContextProps = ComponentProps<typeof Toolbar.Context>

export const useToolbar = Toolbar.useMachine
export const useToolbarContext = Toolbar.useContext
export type UseToolbarProps = Exclude<Parameters<typeof useToolbar>[0], () => unknown>
export type UseToolbarReturn = ReturnType<typeof useToolbar>
