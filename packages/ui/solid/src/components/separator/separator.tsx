import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { merge, omit } from "solid-js"
import { separator } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"

const StyledSeparator = styled(ark.span, separator)

export type SeparatorProps = ComponentProps<typeof StyledSeparator>

export function Separator(props: SeparatorProps) {
  const merged = merge({ orientation: "horizontal" as const }, props)
  const rest = omit(merged, "orientation")
  const fixed = () => typeof merged.orientation === "string"
  return (
    <StyledSeparator
      role={fixed() ? "separator" : "presentation"}
      aria-orientation={fixed() ? (merged.orientation as "horizontal" | "vertical") : undefined}
      orientation={merged.orientation}
      {...rest}
    />
  )
}
