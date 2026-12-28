import type { ComponentProps, JSX } from "@solidjs/web"
import { omit } from "solid-js"
import { styled } from "@isbatak/solid-ui/jsx"
import { colorSwatch } from "@isbatak/panda-ds/recipes"

const StyledColorSwatch = styled("span", colorSwatch)

export type ColorSwatchProps = ComponentProps<typeof StyledColorSwatch> & {
  value: string
}

export function ColorSwatch(props: ColorSwatchProps) {
  const rest = omit(props, "value", "style")
  return (
    <StyledColorSwatch
      {...rest}
      style={{ "--color": props.value, ...(props.style as JSX.CSSProperties | undefined) }}
    />
  )
}
