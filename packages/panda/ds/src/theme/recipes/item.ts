import { defineSlotRecipe } from "@pandacss/dev"

const whenCurrent = <T>(styles: T) => ({ _currentPage: styles, _current: styles, _selected: styles })

export const itemSlotRecipe = defineSlotRecipe({
  className: "item",
  jsx: ["Item", /^Item\./, "ItemGroup"],
  description:
    "Row with media, a title, a description and actions, for settings, lists and nav links. Render it as a link or button to make it interactive; variant sets the look of the current item and surface the look at rest",
  slots: ["root", "media", "content", "title", "description", "actions", "header", "footer"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      w: "full",
      bg: "var(--item-bg)",
      color: "fg",
      textAlign: "start",
      transitionProperty: "background, box-shadow",
      transitionDuration: "fast",
      focusVisibleRing: "inside",
      "--item-media-color": "colors.fg.muted",
      "--item-muted-color": "colors.fg.muted",
      "&:is(a, button, [role=button])": {
        cursor: "button",
        userSelect: "none",
        _hover: {
          bg: "colorPalette.muted.alpha",
        },
        _active: {
          bg: "colorPalette.emphasized.alpha",
        },
      },
      _disabled: {
        layerStyle: "disabled",
        pointerEvents: "none",
      },
    },
    media: {
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "var(--item-media-color)",
    },
    content: {
      flex: "1",
      display: "flex",
      flexDirection: "column",
      minW: "0",
    },
    title: {
      fontWeight: "medium",
    },
    description: {
      color: "var(--item-muted-color)",
    },
    actions: {
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      gap: "2",
      color: "var(--item-muted-color)",
    },
    header: {
      flexBasis: "full",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "2",
    },
    footer: {
      flexBasis: "full",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "2",
    },
  },
  variants: {
    size: {
      sm: {
        root: { gap: "2", px: "3", py: "1.5", minH: "8", borderRadius: "l2" },
        media: { _icon: { boxSize: "4" } },
        title: { textStyle: "sm" },
        description: { textStyle: "xs" },
        actions: { textStyle: "xs", _icon: { boxSize: "4" } },
      },
      md: {
        root: { gap: "3", px: "3", py: "2", minH: "10", borderRadius: "l2" },
        media: { _icon: { boxSize: "5" } },
        title: { textStyle: "md" },
        description: { textStyle: "sm" },
        actions: { textStyle: "sm", _icon: { boxSize: "5" } },
      },
      lg: {
        root: { gap: "4", p: "4", minH: "14", borderRadius: "l3" },
        media: { _icon: { boxSize: "6" } },
        title: { textStyle: "md" },
        description: { textStyle: "sm" },
        actions: { textStyle: "sm", _icon: { boxSize: "5" } },
      },
    },
    variant: {
      subtle: {
        root: whenCurrent({
          layerStyle: "fill.subtle",
          "--item-media-color": "currentColor",
        }),
      },
      solid: {
        root: whenCurrent({
          layerStyle: "fill.solid",
          "--item-media-color": "currentColor",
          "--item-muted-color": "color-mix(in srgb, currentColor 80%, transparent)",
        }),
      },
      raised: {
        root: whenCurrent({
          layerStyle: "fill.raised",
          "--item-media-color": "currentColor",
        }),
      },
    },
    surface: {
      plain: {
        root: { "--item-bg": "transparent" },
      },
      subtle: {
        root: { "--item-bg": "colors.colorPalette.subtle" },
      },
      outline: {
        root: {
          "--item-bg": "transparent",
          borderWidth: "1px",
          borderColor: "border",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "subtle",
    surface: "plain",
  },
})
