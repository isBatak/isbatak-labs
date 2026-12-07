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
  "--tabs-edge-start": { syntax: "<length>", inherits: true, initialValue: "0px" },
  "--tabs-edge-end": { syntax: "<length>", inherits: true, initialValue: "0px" },
}

export const tabsSlotRecipe = defineSlotRecipe({
  slots: ["root", "trigger", "triggerLabel", "list", "content", "contentGroup", "indicator"],
  className: "tabs",
  description: "Switches between panels of content",
  base: {
    root: {
      ...segmentVars,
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
    content: {
      focusVisibleRing: "inside",
      _horizontal: {
        width: "100%",
        pt: "var(--tabs-content-padding)",
      },
      _vertical: {
        height: "100%",
        ps: "var(--tabs-content-padding)",
      },
    },
    indicator: segmentIndicator,
  },
  variants: {
    fitted: {
      true: {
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
      enclosed: {
        root: segmentVariants.enclosed.root,
        list: segmentVariants.enclosed.list,
        trigger: segmentVariants.enclosed.item,
      },
      line: {
        root: segmentVariants.line.root,
        list: segmentVariants.line.list,
        trigger: segmentVariants.line.item,
        indicator: segmentVariants.line.indicator,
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
          transitionTimingFunction: "default",
          "&:has(> [role=tablist] > [role=tab]:first-child:is([aria-selected=true], [data-selected]))": {
            "--tabs-edge-start": "0px",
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
          height: "var(--segment-height)",
          minW: "var(--segment-height)",
          borderWidth: "1px",
          borderColor: "transparent",
          _horizontal: {
            borderBottomWidth: "0",
            borderTopRadius: "var(--segment-radius)",
          },
          _vertical: {
            borderEndWidth: "0",
            borderStartRadius: "var(--segment-radius)",
          },
          "&:is([aria-selected=true], [data-selected], [data-state=checked])": {
            color: "var(--segment-indicator-fg)",
          },
          "&:is([aria-selected=true], [data-selected], [data-state=checked])[data-ssr]": {
            bg: "var(--tabs-panel-bg)",
            borderColor: "border",
          },
          _before: {
            content: '""',
            position: "absolute",
            inset: "1",
            insetX: "0.5",
            zIndex: -1,
            borderRadius: "var(--segment-radius)",
            bg: "transparent",
            transitionProperty: "background-color",
            transitionDuration: "fast",
          },
          "&:not([aria-selected=true], [data-selected])": {
            _hover: {
              _before: { bg: "colorPalette.muted.alpha" },
            },
            _active: {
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
          borderWidth: "1px",
          borderColor: "border",
          borderRadius: "0",
          "&::before, &::after": {
            content: '""',
            position: "absolute",
            pointerEvents: "none",
            background:
              "radial-gradient(circle at var(--folder-x) var(--folder-y), transparent calc(var(--segment-radius) - 1.2px), var(--folder-edge) calc(var(--segment-radius) - 0.8px) calc(var(--segment-radius) - 0.2px), var(--tabs-panel-bg) calc(var(--segment-radius) + 0.2px))",
          },
          _horizontal: {
            borderBottomWidth: "0",
            borderTopRadius: "var(--segment-radius)",
            "&::before, &::after": {
              bottom: "0",
              height: "var(--segment-radius)",
              "--folder-y": "0%",
            },
            _before: {
              right: "100%",
              width: "var(--tabs-edge-start)",
              "--folder-x": "calc(100% - var(--segment-radius))",
            },
            _after: {
              left: "100%",
              width: "var(--tabs-edge-end)",
              "--folder-x": "var(--segment-radius)",
            },
          },
          _vertical: {
            borderEndWidth: "0",
            borderStartRadius: "var(--segment-radius)",
            "&::before, &::after": {
              right: "0",
              width: "var(--segment-radius)",
              "--folder-x": "0%",
            },
            _before: {
              bottom: "100%",
              height: "var(--tabs-edge-start)",
              "--folder-y": "calc(100% - var(--segment-radius))",
            },
            _after: {
              top: "100%",
              height: "var(--tabs-edge-end)",
              "--folder-y": "var(--segment-radius)",
            },
          },
        },
      },
    },
  },
  compoundVariants: [
    {
      variant: "folder",
      fitted: true,
      css: {
        root: {
          "&:has(> [role=tablist] > [role=tab]:is(:last-child, :has(+ :not([role=tab]):last-child)):is([aria-selected=true], [data-selected]))":
            {
              "--tabs-edge-end": "0px",
            },
        },
      },
    },
    {
      variant: "folder",
      justify: "end",
      css: {
        root: {
          "&:has(> [role=tablist] > [role=tab]:is(:last-child, :has(+ :not([role=tab]):last-child)):is([aria-selected=true], [data-selected]))":
            {
              "--tabs-edge-end": "0px",
            },
        },
      },
    },
  ],
  defaultVariants: {
    size: "md",
    variant: "line",
  },
})
