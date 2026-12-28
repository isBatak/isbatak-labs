"use client"

import { createParts, environment, fieldset, locale, provideField } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/field"

export const Field = createParts(
  machine,
  {
    root: "div",
    label: { tag: "label", props: ["item"] },
    helperText: "span",
    errorText: { tag: "span", props: ["match", "id"] },
    indicator: { tag: "span", props: ["type"] },
  },
  [locale, environment, fieldset, provideField],
)
