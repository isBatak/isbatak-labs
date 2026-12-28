import { ark } from "@isbatak/ark-kit/solid"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Quote = styled(ark.q, {
  base: {
    fontWeight: "bold",
    lineHeight: "shorter",
  },
})
export type QuoteProps = ComponentProps<typeof Quote>
