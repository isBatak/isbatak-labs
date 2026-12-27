"use client"

import { createParts, definePrimitive, locale } from "@isbatak/ark-kit/react"
import type { ComponentProps } from "react"
import { anatomy, props } from "../core"
import { connect, machine } from "./search-input-machine"

const parts = createParts(
  definePrimitive({ anatomy, machine, connect, props }),
  {
    root: "div",
    label: "label",
    control: "div",
    icon: "div",
    input: "input",
    clearTrigger: "button",
  },
  [locale],
)

export const SearchInputRoot = parts.Root
export type SearchInputRootProps = ComponentProps<typeof SearchInputRoot>

export const SearchInputRootProvider = parts.RootProvider
export type SearchInputRootProviderProps = ComponentProps<typeof SearchInputRootProvider>

export const SearchInputLabel = parts.Label
export type SearchInputLabelProps = ComponentProps<typeof SearchInputLabel>

export const SearchInputControl = parts.Control
export type SearchInputControlProps = ComponentProps<typeof SearchInputControl>

export const SearchInputIcon = parts.Icon
export type SearchInputIconProps = ComponentProps<typeof SearchInputIcon>

export const SearchInputInput = parts.Input
export type SearchInputInputProps = ComponentProps<typeof SearchInputInput>

export const SearchInputClearTrigger = parts.ClearTrigger
export type SearchInputClearTriggerProps = ComponentProps<typeof SearchInputClearTrigger>

export const SearchInputContext = parts.Context
export type SearchInputContextProps = ComponentProps<typeof SearchInputContext>

export const useSearchInput = parts.use
export type UseSearchInputProps = NonNullable<Parameters<typeof useSearchInput>[0]>
export type UseSearchInputReturn = ReturnType<typeof useSearchInput>

export const useSearchInputContext = parts.useContext
