"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/menubar"

export const Menubar = createParts(machine, { root: "div" }, [locale, environment])

export const useMenubar = Menubar.useMachine
export const useMenubarContext = Menubar.useContext
export type UseMenubarProps = NonNullable<Parameters<typeof useMenubar>[0]>
export type UseMenubarReturn = ReturnType<typeof useMenubar>
