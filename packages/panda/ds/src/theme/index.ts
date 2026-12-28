import { defineThemeVariant } from "@pandacss/dev"

import { animationStyles } from "./animation-styles"
import { breakpoints } from "./breakpoints"
import { keyframes } from "./keyframes"
import { layerStyles } from "./layer-styles"
import { recipes, slotRecipes } from "./recipes"
import { proseRecipe } from "./recipes/prose"
import { semanticTokens } from "./semantic-tokens"
import { textStyles } from "./text-styles"
import { tokens } from "./tokens"
import { viewTransitions } from "./view-transitions"

export const theme = defineThemeVariant({
  breakpoints,
  keyframes,
  tokens,
  semanticTokens,
  recipes,
  slotRecipes,
  textStyles,
  layerStyles,
  animationStyles,
  viewTransitions,
  extend: {
    recipes: {
      prose: proseRecipe,
    },
  },
})

export { conditions } from "./conditions"
export { globalCss } from "./global-css"
export { globalVars } from "./global-vars"
export { patterns } from "./patterns"
export { presetBasePlugin } from "./plugins"
export { utilities } from "./utilities"
export { fieldLabel } from "./recipes/shared/label"
