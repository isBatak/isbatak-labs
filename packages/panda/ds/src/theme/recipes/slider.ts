import { defineSlotRecipe } from "@pandacss/dev"
import { fieldLabel } from "./shared/label"

const active = ".slider__root:is(:hover, [data-focus], [data-dragging]):not([data-disabled]) &"
const paletteSet = ".slider__root[class*='color-palette_'] &"
const thumbHeld = ".slider__root:has(.slider__thumb:active) &"

const glide = {
  transitionDuration: "moderate",
  transitionTimingFunction: "ease-out",
  [thumbHeld]: {
    transitionDuration: "0s",
  },
  _motionReduce: {
    transitionDuration: "0s",
  },
} as const

export const sliderSlotRecipe = defineSlotRecipe({
  className: "slider",
  description:
    "Range input with one or more thumbs. Use capsule for a standalone control; use field for a labelled value or range in a settings panel, where the range is a raised card with grips at its ends.",
  slots: [
    "root",
    "label",
    "thumb",
    "valueText",
    "track",
    "range",
    "control",
    "markerGroup",
    "marker",
    "draggingIndicator",
    "markerIndicator",
    "markerLabel",
  ],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      gap: "1",
      textStyle: "sm",
      position: "relative",
      isolation: "isolate",
      touchAction: "none",
      _disabled: {
        layerStyle: "disabled",
      },
    },
    label: fieldLabel,
    valueText: {
      fontVariantNumeric: "tabular-nums",
      color: "fg.muted",
      transitionProperty: "color",
      transitionDuration: "fast",
      [active]: {
        color: "fg",
      },
    },
    control: {
      display: "inline-flex",
      alignItems: "center",
      position: "relative",
    },
    track: {
      overflow: "hidden",
      borderRadius: "full",
      flex: "1",
    },
    range: {
      width: "inherit",
      height: "inherit",
      ...glide,
      transitionProperty: "left, right, top, bottom",
    },
    markerGroup: {
      position: "absolute!",
      zIndex: "0",
    },
    marker: {
      "--marker-bg": {
        base: "white",
        _underValue: "colors.bg",
      },
      display: "flex",
      alignItems: "center",
      gap: "calc(var(--slider-thumb-size) / 2)",
      color: "fg.muted",
      textStyle: "xs",
      visibility: "[visible !important]",
    },
    markerIndicator: {
      width: "var(--slider-marker-size)",
      height: "var(--slider-marker-size)",
      borderRadius: "full",
      bg: "var(--marker-bg)",
    },
    thumb: {
      width: "var(--slider-thumb-size)",
      height: "var(--slider-thumb-size)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      outline: 0,
      zIndex: "2",
      borderRadius: "full",
      visibility: "[visible !important]",
      ...glide,
      transitionProperty: "inset-inline-start, left, right, bottom, box-shadow",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          "--slider-field-height": "sizes.9",
          "--slider-thumb-size": "sizes.4",
          "--slider-track-size": "sizes.1.5",
          "--slider-marker-center": "spacing.1.5",
          "--slider-marker-size": "sizes.1",
          "--slider-marker-inset": "3px",
        },
      },
      md: {
        root: {
          "--slider-field-height": "sizes.10",
          "--slider-thumb-size": "sizes.5",
          "--slider-track-size": "sizes.2",
          "--slider-marker-center": "spacing.2",
          "--slider-marker-size": "sizes.1",
          "--slider-marker-inset": "spacing.1",
        },
      },
      lg: {
        root: {
          "--slider-field-height": "sizes.11",
          "--slider-thumb-size": "sizes.6",
          "--slider-track-size": "sizes.2.5",
          "--slider-marker-center": "9px",
          "--slider-marker-size": "sizes.1.5",
          "--slider-marker-inset": "5px",
        },
      },
    },
    variant: {
      capsule: {
        track: {
          bg: "bg.emphasized",
        },
        range: {
          bg: "colorPalette.focusRing",
          _disabled: {
            bg: "border.emphasized",
          },
        },
        thumb: {
          width: "calc(var(--slider-thumb-size) * 1.75)",
          bg: "white",
          shadow: "sm",
          "&:focus[data-focus-visible]": {
            boxShadow: "0 0 0 {spacing.1} {colors.colorPalette.focusRing/40}",
          },
          _disabled: {
            bg: "border.emphasized",
            shadow: "none",
          },
        },
      },
      field: {
        root: {
          "--slider-grip-inset": "spacing.3",
          "--slider-field-pad": "spacing.0.5",
          "--slider-field-overhang": "calc(var(--slider-grip-inset) + var(--slider-field-pad))",
          gap: "2",
          "& > :not(.slider__label, .slider__valueText)": {
            gridColumn: "[1 / -1]",
          },
        },
        label: {
          gridColumn: "1",
        },
        valueText: {
          gridColumn: "2",
          justifySelf: "end",
        },
        control: {
          "--slider-track-size": "var(--slider-field-size)",
          "--slider-marker-size": "sizes.2.5",
          "--slider-marker-center": "calc((var(--slider-field-size) - var(--slider-marker-size)) / 2)",
          "--slider-marker-inset": "0",
          cursor: "slider",
          _before: {
            content: '""',
            position: "absolute",
            zIndex: "-1",
            borderRadius: "l3",
            bg: "bg.emphasized",
          },
          "&:has([data-focus-visible]:focus)::before": {
            outlineWidth: "2px",
            outlineStyle: "solid",
            outlineOffset: "2px",
            outlineColor: "colorPalette.focusRing/60",
          },
        },
        track: {
          overflow: "visible",
          _after: {
            content: '""',
            position: "absolute",
            backgroundImage:
              "linear-gradient(var(--slider-tick-direction), transparent calc(100% - 1px), {colors.fg.subtle} calc(100% - 1px))",
            pointerEvents: "none",
            opacity: "0",
            scale: "var(--slider-tick-scale)",
            transitionProperty: "opacity, scale",
            transitionDuration: "moderate",
            transitionTimingFunction: "ease-out",
          },
          [`${active}::after`]: {
            opacity: "1",
            scale: "1 1",
          },
          ".slider__control:has(.slider__markerGroup) &::after": {
            display: "none",
          },
        },
        range: {
          zIndex: "1",
          bg: { base: "bg.panel", _dark: "gray.700" },
          borderRadius: "l2",
          shadow: "glaze",
          [paletteSet]: {
            bg: { base: "colorPalette.subtle", _dark: "colorPalette.emphasized" },
          },
        },
        thumb: {
          borderRadius: "0",
          _before: {
            content: '""',
            position: "absolute",
            inset: "0",
          },
          _after: {
            content: '""',
            position: "absolute",
            inset: "0",
            borderRadius: "full",
            bg: { base: "fg.subtle", _dark: "fg.muted" },
            transitionProperty: "background-color",
            transitionDuration: "fast",
          },
          [active]: {
            _after: {
              bg: { base: "fg.muted", _dark: "fg" },
            },
          },
        },
        markerIndicator: {
          borderRadius: "full",
          bg: "fg.subtle",
          opacity: "0",
          scale: "var(--slider-tick-scale)",
          transitionProperty: "opacity, scale",
          transitionDuration: "moderate",
          transitionTimingFunction: "ease-out",
          [active]: {
            opacity: "1",
            scale: "1 1",
          },
        },
        markerLabel: {
          color: "fg.subtle",
        },
      },
    },
    orientation: {
      vertical: {
        root: {
          display: "inline-flex",
        },
        control: {
          flexDirection: "column",
          height: "100%",
          width: "var(--slider-thumb-size)",
          "&:has(.slider__markerLabel)": {
            marginEnd: "10",
          },
        },
        track: {
          width: "var(--slider-track-size)",
        },
        thumb: {
          left: "50%",
          translate: "-50% 0",
        },
        markerGroup: {
          insetStart: "var(--slider-marker-center)",
          insetBlock: "var(--slider-marker-inset)",
        },
        marker: {
          flexDirection: "row",
          gap: "calc(var(--slider-thumb-size) / 2 + {spacing.1.5})",
        },
      },
      horizontal: {
        control: {
          flexDirection: "row",
          width: "100%",
          minHeight: "var(--slider-thumb-size)",
          "&:has(.slider__markerLabel)": {
            marginBottom: "4",
          },
        },
        track: {
          height: "var(--slider-track-size)",
        },
        thumb: {
          top: "50%",
          translate: "0 -50%",
        },
        markerGroup: {
          top: "var(--slider-marker-center)",
          insetInline: "var(--slider-marker-inset)",
        },
        marker: {
          flexDirection: "column",
        },
      },
    },
  },
  compoundVariants: [
    {
      variant: "capsule",
      orientation: "vertical",
      css: {
        thumb: {
          width: "var(--slider-thumb-size)",
          height: "calc(var(--slider-thumb-size) * 1.75)",
        },
      },
    },
    {
      variant: "field",
      orientation: "horizontal",
      css: {
        root: {
          "--slider-field-size": "var(--slider-field-height)",
          "--slider-tick-scale": "1 0",
          display: "grid",
          gridTemplateColumns: "[minmax(0, 1fr) auto]",
          alignItems: "center",
        },
        control: {
          width: "auto",
          height: "var(--slider-field-size)",
          marginInline: "var(--slider-field-overhang)",
          "&:has(.slider__markerLabel)": {
            marginBottom: "6",
          },
          _before: {
            insetBlock: "0",
            insetInline: "calc(-1 * var(--slider-field-overhang))",
          },
        },
        track: {
          _after: {
            "--slider-tick-direction": "to right",
            insetInline: "0",
            top: "50%",
            height: "var(--slider-marker-size)",
            translate: "0 -50%",
            backgroundSize: "[10% 100%]",
            backgroundRepeat: "repeat-x",
            clipPath: "inset(0 2px 0 0)",
          },
        },
        range: {
          width: "auto",
          height: "auto",
          insetBlock: "var(--slider-field-pad)",
          marginInline: "calc(-1 * var(--slider-grip-inset))",
        },
        thumb: {
          width: "0",
          height: "[40%]",
          _before: {
            marginInline: "calc(-1 * var(--slider-grip-inset))",
          },
          _after: {
            marginInline: "-1px",
          },
        },
        marker: {
          gap: "calc(var(--slider-marker-center) + {spacing.1.5})",
        },
        markerIndicator: {
          width: "[1px]",
        },
      },
    },
    {
      variant: "field",
      orientation: "vertical",
      css: {
        root: {
          "--slider-field-size": "var(--slider-field-height)",
          "--slider-tick-scale": "0 1",
          alignItems: "center",
        },
        control: {
          flex: "1",
          width: "var(--slider-field-size)",
          height: "auto",
          marginBlock: "var(--slider-field-overhang)",
          _before: {
            insetInline: "0",
            insetBlock: "calc(-1 * var(--slider-field-overhang))",
          },
        },
        track: {
          _after: {
            "--slider-tick-direction": "to bottom",
            insetBlock: "0",
            insetStart: "50%",
            width: "var(--slider-marker-size)",
            translate: "-50% 0",
            backgroundSize: "[100% 10%]",
            backgroundRepeat: "repeat-y",
            clipPath: "inset(0 0 2px 0)",
          },
        },
        range: {
          width: "auto",
          height: "auto",
          insetInline: "var(--slider-field-pad)",
          marginBlock: "calc(-1 * var(--slider-grip-inset))",
        },
        thumb: {
          width: "[40%]",
          height: "0",
          _before: {
            marginBlock: "calc(-1 * var(--slider-grip-inset))",
          },
          _after: {
            marginBlock: "-1px",
          },
        },
        marker: {
          gap: "calc(var(--slider-marker-center) + {spacing.1.5})",
        },
        markerIndicator: {
          height: "[1px]",
        },
      },
    },
  ],
  defaultVariants: {
    size: "md",
    variant: "capsule",
    orientation: "horizontal",
  },
})
