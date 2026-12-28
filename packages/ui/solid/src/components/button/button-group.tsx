import { type ButtonVariantProps, button } from "@isbatak/panda-ds/recipes"
import { omit } from "solid-js"

import { Group, type GroupProps } from "../group"
import { ButtonPropsProvider } from "./button"
import { pick } from "../../pick"

const sharedKeys = button.variantKeys.filter((key) => key !== "orientation")

export interface ButtonGroupProps extends GroupProps, Omit<ButtonVariantProps, "orientation"> {}

export function ButtonGroup(props: ButtonGroupProps) {
  const variantProps = pick(props, sharedKeys)
  const groupProps = omit(props, ...sharedKeys)
  return (
    <ButtonPropsProvider value={variantProps}>
      <Group {...groupProps} />
    </ButtonPropsProvider>
  )
}
