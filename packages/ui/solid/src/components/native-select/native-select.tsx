import { ark } from "@isbatak/ark-kit/solid"
import { FieldSelect } from "../field/field-control"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { nativeSelect } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"

import { Icon } from "../icon"

const { withProvider, withContext } = createSlotRecipeContext(nativeSelect)

export const NativeSelectRoot = withProvider(ark.div, "root")
export type NativeSelectRootProps = ComponentProps<typeof NativeSelectRoot>

export const NativeSelectField = withContext(FieldSelect, "field")
export type NativeSelectFieldProps = ComponentProps<typeof NativeSelectField>

const StyledNativeSelectIndicator = withContext(ark.div, "indicator")
export type NativeSelectIndicatorProps = ComponentProps<typeof StyledNativeSelectIndicator>

export function NativeSelectIndicator(props: NativeSelectIndicatorProps) {
  const rest = omit(props, "children")
  return (
    <StyledNativeSelectIndicator {...rest}>
      {props.children ?? <Icon name="chevron-down" />}
    </StyledNativeSelectIndicator>
  )
}
