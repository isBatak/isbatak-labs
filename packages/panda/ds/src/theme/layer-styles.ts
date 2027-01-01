import { defineLayerStyles } from "@pandacss/dev"

export const layerStyles = defineLayerStyles({
  fill: {
    muted: {
      value: {
        background: "colorPalette.muted",
        color: "colorPalette.fg",
      },
    },
    subtle: {
      value: {
        background: "colorPalette.subtle",
        color: "colorPalette.fg",
      },
    },
    surface: {
      value: {
        background: "colorPalette.subtle",
        color: "colorPalette.fg",
        boxShadow: "0 0 0px 1px var(--shadow-color)",
        boxShadowColor: "colorPalette.muted",
      },
    },
    solid: {
      value: {
        background: "colorPalette.solid",
        color: "colorPalette.contrast",
      },
    },
    raised: {
      description:
        "Current item in a nav or list on a tinted background such as bg.subtle: a white fill with a small shadow. On bg or bg.panel, such as in a drawer, dialog or card, it doesn't show, so use colorPalette.muted.alpha there",
      value: {
        background: "bg.panel",
        color: "fg",
        boxShadow: "xs",
        _dark: {
          background: "gray.muted.alpha",
        },
      },
    },
  },
  outline: {
    subtle: {
      value: {
        color: "colorPalette.fg",
        boxShadow: "inset 0 0 0px 1px var(--shadow-color)",
        boxShadowColor: "colorPalette.subtle",
      },
    },
    solid: {
      value: {
        borderWidth: "1px",
        borderColor: "colorPalette.solid",
        color: "colorPalette.fg",
      },
    },
  },
  indicator: {
    bottom: {
      value: {
        position: "relative",
        "--indicator-color-fallback": "colors.colorPalette.solid",
        _before: {
          content: '""',
          position: "absolute",
          bottom: "var(--indicator-offset-y, 0)",
          insetInline: "var(--indicator-offset-x, 0)",
          height: "var(--indicator-thickness, {spacing.px})",
          background: "var(--indicator-color, var(--indicator-color-fallback))",
        },
      },
    },
    top: {
      value: {
        position: "relative",
        "--indicator-color-fallback": "colors.colorPalette.solid",
        _before: {
          content: '""',
          position: "absolute",
          top: "var(--indicator-offset-y, 0)",
          insetInline: "var(--indicator-offset-x, 0)",
          height: "var(--indicator-thickness, {spacing.px})",
          background: "var(--indicator-color, var(--indicator-color-fallback))",
        },
      },
    },
    start: {
      value: {
        position: "relative",
        "--indicator-color-fallback": "colors.colorPalette.solid",
        _before: {
          content: '""',
          position: "absolute",
          insetInlineStart: "var(--indicator-offset-x, 0)",
          insetBlock: "var(--indicator-offset-y, 0)",
          width: "var(--indicator-thickness, {spacing.px})",
          background: "var(--indicator-color, var(--indicator-color-fallback))",
        },
      },
    },
    end: {
      value: {
        position: "relative",
        "--indicator-color-fallback": "colors.colorPalette.solid",
        _before: {
          content: '""',
          position: "absolute",
          insetInlineEnd: "var(--indicator-offset-x, 0)",
          insetBlock: "var(--indicator-offset-y, 0)",
          width: "var(--indicator-thickness, {spacing.px})",
          background: "var(--indicator-color, var(--indicator-color-fallback))",
        },
      },
    },
  },
  imageOutline: {
    description:
      "Use on images and avatars. Draws a faint 1px line just inside the edge, black in light mode and white in dark mode, so pale images don't blend into the page. Doesn't take up space or shift layout. Set --image-outline-opacity (0–1, default 0.1) to change its strength.",
    value: {
      outlineWidth: "1px",
      outlineStyle: "solid",
      outlineOffset: "-1px",
      outlineColor: "color-mix(in srgb, {colors.black} calc(var(--image-outline-opacity, 0.1) * 100%), transparent)",
      _dark: {
        outlineColor: "color-mix(in srgb, {colors.white} calc(var(--image-outline-opacity, 0.1) * 100%), transparent)",
      },
    },
  },
  disabled: {
    value: {
      opacity: "0.5",
      cursor: "not-allowed",
    },
  },
  none: {
    value: {},
  },
})
