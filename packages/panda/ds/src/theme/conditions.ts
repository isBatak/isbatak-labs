import { defineConditions } from "@pandacss/dev"

import { radiusCondition, radiusPresets } from "./radius"

export const conditions = defineConditions({
  extend: {
    hover: {
      "@media (hover: hover)": {
        "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])": "@slot",
      },
    },
    active: {
      "@media all": {
        "&:is(:active, [data-active]):not(:disabled, [data-disabled], [data-state=open])": "@slot",
      },
    },
    groupHover: ".group:is(:hover, [data-hover]):not(:disabled, [data-disabled]) &",
    groupActive: ".group:is(:active, [data-active]):not(:disabled, [data-disabled]) &",
    peerHover: ".peer:is(:hover, [data-hover]):not(:disabled, [data-disabled]) ~ &",
    peerActive: ".peer:is(:active, [data-active]):not(:disabled, [data-disabled]) ~ &",
    icon: "& :where(svg)",
    iconStart: "& :where([data-icon-start])",
    iconEnd: "& :where([data-icon-end])",
    dark: ".dark &",
    light: ":root &, .light &",
    motionReduce: "@media (prefers-reduced-motion: reduce)",
    ...Object.fromEntries(radiusPresets.map((preset) => [radiusCondition(preset), `[data-radius="${preset}"] &`])),
  },
})
