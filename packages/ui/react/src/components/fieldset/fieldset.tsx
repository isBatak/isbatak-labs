"use client"

import { createParts, environment, fieldset as fieldsetTrait, locale, provideFieldset } from "@isbatak/ark-kit/react"
import { ark } from "@isbatak/ark-kit/react/factory"
import * as machine from "@zag-js/fieldset"
import type { ComponentProps } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { fieldset } from "@isbatak/panda-ds/recipes"

const Fieldset = createParts(machine, { root: "fieldset", legend: "legend", helperText: "span", errorText: "span" }, [
  locale,
  environment,
  fieldsetTrait,
  provideFieldset,
])

const { withProvider, withContext } = createSlotRecipeContext(fieldset)

export const FieldsetRoot = withProvider(Fieldset.Root, "root")
export type FieldsetRootProps = ComponentProps<typeof FieldsetRoot>

export const FieldsetLegend = withContext(Fieldset.Legend, "legend")
export type FieldsetLegendProps = ComponentProps<typeof FieldsetLegend>

export const FieldsetContent = withContext(ark.div, "content")
export type FieldsetContentProps = ComponentProps<typeof FieldsetContent>

export const FieldsetHelperText = withContext(Fieldset.HelperText, "helperText")
export type FieldsetHelperTextProps = ComponentProps<typeof FieldsetHelperText>

export const FieldsetErrorText = withContext(Fieldset.ErrorText, "errorText")
export type FieldsetErrorTextProps = ComponentProps<typeof FieldsetErrorText>

export const FieldsetContext = Fieldset.Context
export type FieldsetContextProps = ComponentProps<typeof FieldsetContext>

export const useFieldset = Fieldset.useMachine
export const useFieldsetContext = Fieldset.useContext
export type UseFieldsetProps = NonNullable<Parameters<typeof useFieldset>[0]>
export type UseFieldsetReturn = ReturnType<typeof useFieldset>
