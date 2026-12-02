import { createRequire } from "node:module"

const require = createRequire(import.meta.url)

test.each([
  "@zag-js/tabs",
  "@zag-js/popover",
  "@zag-js/tooltip",
  "@zag-js/accordion",
  "@zag-js/collapsible",
  "@zag-js/checkbox",
  "@zag-js/switch",
  "@zag-js/toggle-group",
  "@zag-js/dialog",
  "@zag-js/select",
  "@zag-js/combobox",
  "@zag-js/menu",
])("%s resolves to the catalog version", (name) => {
  const manifest = require(`${name}/package.json`) as { version: string }
  expect(manifest.version).toBe("2.0.0-next.3")
})
