const errors = (condition: string, selector: string) => [
  { messageId: "preferCondition", data: { condition, selector } },
]

export const preferConditionCases = {
  valid: [
    `const s = { _icon: { color: "fg" } }`,
    `const s = { "&[data-reverse]": { color: "fg" } }`,
    `const s = { "&::before, &::after": { color: "fg" } }`,
    `const s = { "&[data-open]:hover": { color: "fg" } }`,
    `const s = { "& > * + *": { color: "fg" } }`,
    `const s = { "&[data-active]": { color: "fg" } }`,
    `const s = { label: "& svg" }`,
  ],
  invalid: [
    { code: `const s = { "& :where(svg)": { color: "fg" } }`, errors: errors("_icon", "& :where(svg)") },
    { code: `const s = { "& svg": { color: "fg" } }`, errors: errors("_icon", "& svg") },
    { code: `const s = { "&>svg": { color: "fg" } }`, errors: errors("_icon", "&>svg") },
    { code: `const s = { "&::before": { color: "fg" } }`, errors: errors("_before", "&::before") },
    { code: `const s = { "&:hover": { color: "fg" } }`, errors: errors("_hover", "&:hover") },
    { code: `const s = { "&[hidden]": { color: "fg" } }`, errors: errors("_hidden", "&[hidden]") },
    {
      code: `const s = { "&[data-orientation='vertical']": { color: "fg" } }`,
      errors: errors("_vertical", "&[data-orientation='vertical']"),
    },
  ],
}

export const customConditions = {
  iconStart: "& :where([data-icon-start])",
}

export const customConditionCases = {
  valid: [`const s = { "& svg": { color: "fg" } }`],
  invalid: [
    {
      code: `const s = { "& > [data-icon-start]": { color: "fg" } }`,
      errors: errors("_iconStart", "& > [data-icon-start]"),
    },
  ],
}
