export const preferColorOpacityModifierCases = {
  valid: [
    `const s = { bg: "fg.inverted/10" }`,
    `const s = { "--ring": "{colors.fg.inverted/50}" }`,
    `const s = { outlineColor: "color-mix(in srgb, {colors.black} calc(var(--o) * 100%), transparent)" }`,
    `const s = { outlineColor: "color-mix(in srgb, var(--focus-ring-color), transparent 60%)" }`,
    `const s = { bg: "color-mix(in oklab, {colors.red.500}, {colors.blue.500})" }`,
  ],
  invalid: [
    {
      code: `const s = { bg: "color-mix(in oklab, {colors.fg.inverted} 10%, transparent)" }`,
      output: `const s = { bg: "fg.inverted/10" }`,
      errors: [{ messageId: "preferModifier" }],
    },
    {
      code: `const s = { "--ring": "color-mix(in oklab, {colors.fg.inverted} 50%, transparent)" }`,
      output: `const s = { "--ring": "{colors.fg.inverted/50}" }`,
      errors: [{ messageId: "preferModifier" }],
    },
    {
      code: `const s = { boxShadow: "0 0 0 1px color-mix(in oklab, {colors.border} 40%, transparent)" }`,
      output: `const s = { boxShadow: "0 0 0 1px {colors.border/40}" }`,
      errors: [{ messageId: "preferModifier" }],
    },
    {
      code: `const s = { color: 'color-mix(in oklab, {colors.gray.500} 12.5%, transparent)' }`,
      output: `const s = { color: 'gray.500/12.5' }`,
      errors: [{ messageId: "preferModifier" }],
    },
    {
      code: `const s = { borderColor: "color-mix(in srgb, {colors.black} 20%, transparent)" }`,
      output: null,
      errors: [{ messageId: "preferModifierSpace" }],
    },
    {
      code: `const s = { border: "color-mix(in oklab, {colors.a} 10%, transparent) color-mix(in oklab, {colors.b} 20%, transparent)" }`,
      output: `const s = { border: "{colors.a/10} {colors.b/20}" }`,
      errors: [{ messageId: "preferModifier" }, { messageId: "preferModifier" }],
    },
  ],
}
