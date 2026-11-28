import { defineSemanticTokens } from "@pandacss/dev"

export const colors = defineSemanticTokens.colors({
  currentBg: {
    description: "Background of the nearest ancestor that set one; use with bg or bgColor",
    value: "var(--bg-currentcolor, {colors.bg})",
  },
  elevation: {
    sunken: {
      value: { base: "{colors.neutral.150}", _dark: "{colors.neutral.900}" },
    },
    base: {
      value: { base: "{colors.neutral.100}", _dark: "{colors.neutral.850}" },
    },
    raised: {
      value: { base: "{colors.neutral.75}", _dark: "{colors.neutral.800}" },
    },
    floating: {
      value: { base: "{colors.neutral.50}", _dark: "{colors.neutral.750}" },
    },
    overlay: {
      value: { base: "{colors.neutral.25}", _dark: "{colors.neutral.700}" },
    },
    highlight: {
      value: { base: "{colors.white/55}", _dark: "{colors.white/5}" },
    },
    shade: { value: { base: "{colors.black/6}", _dark: "{colors.black/20}" } },
  },
  bg: {
    DEFAULT: { value: "{colors.elevation.base}" },
    subtle: { value: "{colors.elevation.raised}" },
    sunken: { value: "{colors.elevation.sunken}" },
    muted: {
      value: { base: "{colors.neutral.200}", _dark: "{colors.neutral.750}" },
    },
    emphasized: {
      value: { base: "{colors.neutral.250}", _dark: "{colors.neutral.700}" },
    },
    hover: {
      value: { base: "{colors.neutral.500/12}", _dark: "{colors.neutral.400/16}" },
    },
    active: {
      value: { base: "{colors.neutral.500/20}", _dark: "{colors.neutral.400/10}" },
    },
    inverted: {
      value: { base: "{colors.neutral.850}", _dark: "{colors.neutral.100}" },
    },
    panel: { value: "{colors.elevation.floating}" },
    error: { value: "{colors.accent.subtle}" },
    warning: { value: "{colors.accent.subtle}" },
    success: { value: "{colors.neutral.subtle}" },
    info: { value: "{colors.neutral.subtle}" },
  },
  fg: {
    DEFAULT: {
      value: { base: "{colors.neutral.925}", _dark: "{colors.neutral.100}" },
    },
    muted: {
      value: { base: "{colors.neutral.600}", _dark: "{colors.neutral.400}" },
    },
    subtle: {
      value: { base: "{colors.neutral.500}", _dark: "{colors.neutral.600}" },
    },
    inverted: {
      value: { base: "{colors.neutral.100}", _dark: "{colors.neutral.925}" },
    },
    error: { value: "{colors.accent.fg}" },
    warning: { value: "{colors.accent.fg}" },
    success: { value: "{colors.neutral.fg}" },
    info: { value: "{colors.neutral.fg}" },
  },
  border: {
    DEFAULT: {
      value: { base: "{colors.neutral.250}", _dark: "{colors.neutral.925}" },
    },
    muted: {
      value: { base: "{colors.neutral.200}", _dark: "{colors.neutral.900}" },
    },
    subtle: {
      value: { base: "{colors.neutral.150}", _dark: "{colors.neutral.875}" },
    },
    emphasized: {
      value: { base: "{colors.neutral.300}", _dark: "{colors.neutral.950}" },
    },
    inverted: {
      value: { base: "{colors.neutral.850}", _dark: "{colors.neutral.100}" },
    },
    error: { value: "{colors.accent.border}" },
    warning: { value: "{colors.accent.border}" },
    success: { value: "{colors.neutral.border}" },
    info: { value: "{colors.neutral.border}" },
  },
  neutral: {
    contrast: {
      value: { base: "{colors.neutral.50}", _dark: "{colors.neutral.925}" },
    },
    fg: {
      value: { base: "{colors.neutral.850}", _dark: "{colors.neutral.200}" },
    },
    subtle: { value: "{colors.elevation.raised}" },
    muted: {
      value: { base: "{colors.neutral.200}", _dark: "{colors.neutral.750}" },
    },
    emphasized: {
      value: { base: "{colors.neutral.250}", _dark: "{colors.neutral.700}" },
    },
    hover: {
      value: { base: "{colors.neutral.500/12}", _dark: "{colors.neutral.400/16}" },
    },
    active: {
      value: { base: "{colors.neutral.500/20}", _dark: "{colors.neutral.400/10}" },
    },
    solid: {
      value: { base: "{colors.neutral.925}", _dark: "{colors.neutral.100}" },
    },
    focusRing: {
      value: { base: "{colors.neutral.500}", _dark: "{colors.neutral.600}" },
    },
    border: {
      value: { base: "{colors.neutral.250}", _dark: "{colors.neutral.925}" },
    },
  },
  accent: {
    contrast: { value: "{colors.white}" },
    fg: {
      value: { base: "{colors.accent.600}", _dark: "{colors.accent.400}" },
    },
    subtle: {
      value: { base: "{colors.accent.50}", _dark: "{colors.accent.950}" },
    },
    muted: {
      value: { base: "{colors.accent.100}", _dark: "{colors.accent.900}" },
    },
    emphasized: {
      value: { base: "{colors.accent.200}", _dark: "{colors.accent.800}" },
    },
    hover: {
      value: { base: "{colors.accent.500/12}", _dark: "{colors.accent.400/16}" },
    },
    active: {
      value: { base: "{colors.accent.500/20}", _dark: "{colors.accent.400/10}" },
    },
    solid: { value: "{colors.accent.500}" },
    focusRing: { value: "{colors.accent.500}" },
    border: {
      value: { base: "{colors.accent.200}", _dark: "{colors.accent.800}" },
    },
  },
})
