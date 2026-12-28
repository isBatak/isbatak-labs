"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/toggle"
import { styled } from "@isbatak/panda-ds/jsx"
import type { ComponentProps, ReactNode } from "react"

const Toggle = createParts(machine, { root: "button", indicator: "span" }, [locale, environment])

export const ToggleRoot = styled(Toggle.Root)
export type ToggleRootProps = ComponentProps<typeof ToggleRoot>

interface ToggleStateContentProps extends ComponentProps<typeof Toggle.Indicator> {
  fallback?: ReactNode | undefined
}

function ToggleStateContent({ fallback, children, ...props }: ToggleStateContentProps) {
  return (
    <Toggle.Indicator {...props}>
      <Toggle.Context>{(api) => (api.pressed ? children : fallback)}</Toggle.Context>
    </Toggle.Indicator>
  )
}

export const ToggleIndicator = styled(ToggleStateContent)
export type ToggleIndicatorProps = ComponentProps<typeof ToggleIndicator>

export const ToggleContext = Toggle.Context

export const useToggle = Toggle.useMachine
export const useToggleContext = Toggle.useContext
export type UseToggleReturn = ReturnType<typeof useToggle>
