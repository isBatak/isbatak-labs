import { ark } from "@isbatak/ark-kit/vue"
import { linkOverlay } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/vue-ui/jsx"
import type { ComponentProps } from "vue-component-type-helpers"

import type { SystemStyleObject } from "../../../styled-system/types"

export const LinkBox = styled(ark.div, {
  base: {
    position: "relative",
    "& a[href]:not([data-link-overlay]), & abbr[title]": {
      position: "relative",
      zIndex: "[1]",
    },
  },
})
export type LinkBoxProps = ComponentProps<typeof LinkBox>

export const LinkOverlay = styled(
  ark.a,
  { base: linkOverlay.raw() as SystemStyleObject },
  { defaultProps: { "data-link-overlay": "" } },
)
export type LinkOverlayProps = ComponentProps<typeof LinkOverlay>
