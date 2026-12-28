import type { ComponentProps } from "svelte"
import { Clipboard } from "./clipboard-parts"

export const ClipboardContext = Clipboard.Context
export type ClipboardContextProps = ComponentProps<typeof Clipboard.Context>

export const useClipboard = Clipboard.useMachine
export const useClipboardContext = Clipboard.useContext
export type UseClipboardProps = Exclude<Parameters<typeof useClipboard>[0], () => unknown>
export type UseClipboardReturn = ReturnType<typeof useClipboard>
