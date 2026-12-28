import { defineSlotRecipe, defineStyles } from "@pandacss/dev"
import type { GlobalVarsDefinition } from "@pandacss/types"

import {
  segmentFitted,
  segmentIndicator,
  segmentItem,
  segmentJustify,
  segmentSizes,
  segmentVariants,
  segmentVars,
} from "./shared/segment"

export const tabsGlobalVars: GlobalVarsDefinition = {
  "--tabs-edge-start": {
    syntax: "<length>",
    inherits: true,
    initialValue: "0px",
  },
  "--tabs-edge-end": {
    syntax: "<length>",
    inherits: true,
    initialValue: "0px",
  },
}

export const tabsSlotRecipe = defineSlotRecipe({
  slots: ["root", "trigger", "triggerLabel", "separator", "list", "content", "contentGroup", "indicator"],
  className: "tabs",
  description: "Switches between panels of content",
  base: {
    root: {
      ...segmentVars,
      "--tabs-last-edge-end": "var(--segment-radius)",
      position: "relative",
      _horizontal: {
        display: "block",
      },
      _vertical: {
        display: "flex",
      },
    },
    list: {
      display: "inline-flex",
      position: "relative",
      isolation: "isolate",
      _horizontal: {
        flexDirection: "row",
      },
      _vertical: {
        flexDirection: "column",
      },
    },
    trigger: {
      ...segmentItem,
      outline: "0",
      cursor: "button",
      _icon: {
        flexShrink: "0",
      },
      _focusVisible: {
        zIndex: 1,
        outline: "2px solid",
        outlineColor: "colorPalette.focusRing",
      },
    },
    triggerLabel: {
      minW: "4ch",
    },
    separator: {
      flexShrink: "0",
      alignSelf: "center",
      bg: "border",
      width: "1px",
      height: "calc(var(--segment-height) * 0.4)",
      transitionProperty: "opacity",
      transitionDuration: "fast",
      "[data-orientation=vertical] > &": {
        width: "calc(var(--segment-height) * 0.4)",
        height: "1px",
      },
      "[role=tab]:is([aria-selected=true], [data-selected]) + &, &:has(+ [role=tab]:is([aria-selected=true], [data-selected]))":
        {
          opacity: "0",
        },
    },
    content: {
      focusVisibleRing: "inside",
      _horizontal: {
        width: "100%",
        pt: "var(--tabs-content-padding)",
      },
      _vertical: {
        flex: "1",
        height: "100%",
        ps: "var(--tabs-content-padding)",
      },
    },
    indicator: segmentIndicator,
  },
  variants: {
    fitted: {
      true: {
        root: { "--tabs-last-edge-end": "0px" },
        list: segmentFitted.list,
        trigger: segmentFitted.item,
      },
    },
    justify: {
      start: {
        list: segmentJustify.start,
      },
      center: {
        list: segmentJustify.center,
      },
      end: {
        root: { "--tabs-last-edge-end": "0px" },
        list: segmentJustify.end,
      },
    },
    size: {
      "2xs": {
        root: defineStyles({
          ...segmentSizes["2xs"].root,
          "--tabs-content-padding": "spacing.2",
        }),
        trigger: defineStyles({
          ...segmentSizes["2xs"].item,
          _icon: { width: "3", height: "3" },
        }),
      },
      xs: {
        root: defineStyles({
          ...segmentSizes.xs.root,
          "--tabs-content-padding": "spacing.2.5",
        }),
        trigger: defineStyles({
          ...segmentSizes.xs.item,
          _icon: { width: "3.5", height: "3.5" },
        }),
      },
      sm: {
        root: defineStyles({
          ...segmentSizes.sm.root,
          "--tabs-content-padding": "spacing.3",
        }),
        trigger: defineStyles({
          ...segmentSizes.sm.item,
          _icon: { width: "4", height: "4" },
        }),
      },
      md: {
        root: defineStyles({
          ...segmentSizes.md.root,
          "--tabs-content-padding": "spacing.4",
        }),
        trigger: defineStyles({
          ...segmentSizes.md.item,
          _icon: { width: "4", height: "4" },
        }),
      },
      lg: {
        root: defineStyles({
          ...segmentSizes.lg.root,
          "--tabs-content-padding": "spacing.4.5",
        }),
        trigger: defineStyles({
          ...segmentSizes.lg.item,
          _icon: { width: "5", height: "5" },
        }),
      },
    },
    variant: {
      line: {
        root: segmentVariants.line.root,
        list: segmentVariants.line.list,
        trigger: segmentVariants.line.item,
        indicator: segmentVariants.line.indicator,
      },
      enclosed: {
        root: segmentVariants.enclosed.root,
        list: segmentVariants.enclosed.list,
        trigger: segmentVariants.enclosed.item,
      },
      subtle: {
        root: segmentVariants.subtle.root,
        trigger: segmentVariants.subtle.item,
      },
      outline: {
        root: segmentVariants.outline.root,
        list: segmentVariants.outline.list,
        trigger: segmentVariants.outline.item,
        indicator: segmentVariants.outline.indicator,
      },
      plain: {
        root: segmentVariants.plain.root,
        trigger: segmentVariants.plain.item,
      },
      folder: {
        root: {
          "--tabs-panel-bg": "colors.bg.subtle",
          "--segment-indicator-bg": "var(--tabs-panel-bg)",
          "--segment-indicator-shadow": "none",
          "--segment-indicator-fg": "colors.fg",
          "--segment-radius": "radii.l3",
          "--tabs-edge-start": "var(--segment-radius)",
          "--tabs-edge-end": "var(--segment-radius)",
          transitionProperty: "--tabs-edge-start, --tabs-edge-end",
          transitionDuration: "moderate",
          transitionTimingFunction: "ease-in-out",
          _vertical: {
            "--tabs-last-edge-end": "0px",
          },
          "&:has(> [role=tablist] > [role=tab]:nth-child(1 of [role=tab]):is([aria-selected=true], [data-selected]))": {
            "--tabs-edge-start": "0px",
          },
          "&:has(> [role=tablist] > [role=tab]:nth-last-child(1 of [role=tab]):is([aria-selected=true], [data-selected]))":
            {
              "--tabs-edge-end": "var(--tabs-last-edge-end)",
            },
        },
        list: {
          zIndex: 1,
          _horizontal: {
            mb: "-1px",
          },
          _vertical: {
            me: "-1px",
          },
        },
        trigger: {
          "--tabs-hover-gap": "4px",
          "--tabs-border": "1px",
          height: "var(--segment-height)",
          minW: "var(--segment-height)",
          borderWidth: "var(--tabs-border)",
          borderColor: "transparent",
          _horizontal: {
            borderBottomWidth: "0",
            borderTopRadius: "var(--segment-radius)",
            _before: {
              top: "var(--tabs-hover-gap)",
              bottom: "calc(var(--tabs-hover-gap) + var(--tabs-border))",
              insetInline: "calc(var(--tabs-hover-gap) - var(--tabs-border))",
            },
          },
          _vertical: {
            borderEndWidth: "0",
            borderStartRadius: "var(--segment-radius)",
            _before: {
              insetBlock: "calc(var(--tabs-hover-gap) - var(--tabs-border))",
              insetInlineStart: "calc(var(--tabs-hover-gap) - var(--tabs-border))",
              insetInlineEnd: "calc(var(--tabs-hover-gap) + var(--tabs-border))",
            },
          },
          "&:is([aria-selected=true], [data-selected], [data-state=checked])": {
            color: "var(--segment-indicator-fg)",
          },
          "&:is([aria-selected=true], [data-selected], [data-state=checked]):is([data-ssr], [data-indicator-pending])":
            {
              bg: "var(--tabs-panel-bg)",
              borderColor: "border",
            },
          _before: {
            content: '""',
            position: "absolute",
            zIndex: -1,
            borderRadius: "var(--segment-radius)",
            bg: "transparent",
            transitionProperty: "background-color",
            transitionDuration: "fast",
          },
          _hover: {
            _before: { bg: "colorPalette.muted.alpha" },
          },
          "&:not([aria-selected=true], [data-selected])": {
            _active: {
              scale: "0.96",
              _before: {
                bg: "colorPalette.emphasized.alpha",
              },
            },
          },
        },
        content: {
          bg: "var(--tabs-panel-bg)",
          borderWidth: "1px",
          borderRadius: "var(--segment-radius)",
          borderStartStartRadius: "var(--tabs-edge-start)",
          p: "var(--tabs-content-padding)",
          _horizontal: {
            borderStartEndRadius: "var(--tabs-edge-end)",
          },
          _vertical: {
            borderEndStartRadius: "var(--tabs-edge-end)",
          },
        },
        indicator: {
          "--folder-edge": "colors.border",
          "--transition-duration": "durations.moderate",
          "--transition-timing-function": "easings.ease-in-out",
          borderWidth: "1px",
          borderColor: "border",
          borderRadius: "0",
          "&::before, &::after": {
            content: '""',
            position: "absolute",
            pointerEvents: "none",
            width: "var(--folder-r)",
            height: "var(--folder-r)",
            background:
              "radial-gradient(circle at var(--folder-x) var(--folder-y), transparent calc(var(--folder-r) - 1.2px), var(--folder-edge) calc(var(--folder-r) - 0.8px) calc(var(--folder-r) - 0.2px), var(--tabs-panel-bg) calc(var(--folder-r) + 0.2px))",
          },
          _before: {
            "--folder-r": "var(--tabs-edge-start)",
          },
          _after: {
            "--folder-r": "var(--tabs-edge-end)",
          },
          _rtl: {
            "&::before, &::after": {
              transform: "scaleX(-1)",
            },
          },
          _horizontal: {
            borderBottomWidth: "0",
            borderTopRadius: "var(--segment-radius)",
            "&::before, &::after": {
              bottom: "0",
              "--folder-y": "0%",
            },
            _before: {
              insetInlineEnd: "100%",
              "--folder-x": "0%",
            },
            _after: {
              insetInlineStart: "100%",
              "--folder-x": "100%",
            },
          },
          _vertical: {
            borderEndWidth: "0",
            borderStartRadius: "var(--segment-radius)",
            "&::before, &::after": {
              insetInlineEnd: "0",
              "--folder-x": "0%",
            },
            _before: {
              bottom: "100%",
              "--folder-y": "0%",
            },
            _after: {
              top: "100%",
              "--folder-y": "100%",
            },
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "line",
  },
})
