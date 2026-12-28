import type { ComponentProps } from "svelte"
import { PasswordInput } from "./password-input-parts"

export const PasswordInputContext = PasswordInput.Context
export type PasswordInputContextProps = ComponentProps<typeof PasswordInput.Context>

export const usePasswordInput = PasswordInput.useMachine
export const usePasswordInputContext = PasswordInput.useContext
export type UsePasswordInputProps = Exclude<Parameters<typeof usePasswordInput>[0], () => unknown>
export type UsePasswordInputReturn = ReturnType<typeof usePasswordInput>
