import { RuleTester } from "oxlint/plugins-dev"

import plugin from "../src/index.ts"

RuleTester.describe = describe
RuleTester.it = it

const drawer = `import { Drawer } from "@isbatak/react-ui/drawer"\n`
const options = [{ rootless: ["Format", "Checkbox.Group"] }]

new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } }).run(
  "parts-with-root",
  plugin.rules["parts-with-root"]!,
  {
    valid: [
      `${drawer}const a = <Drawer.Root><Drawer.Body /></Drawer.Root>`,
      `${drawer}const a = <Drawer.RootProvider value={drawer}><Drawer.Body /></Drawer.RootProvider>`,
      `${drawer}const Rows = () => <Drawer.Body />\nconst a = <Drawer.Root><Rows /></Drawer.Root>`,
      `import { Caliper } from "../ui/caliper"\nconst a = <Caliper.Figure />`,
      `const Context = createContext(null)\nconst a = <Context.Provider value={null} />`,
      { code: `import { Format } from "@isbatak/react-ui/format"\nconst a = <Format.Number value={1} />`, options },
      { code: `import { Checkbox } from "@isbatak/react-ui/checkbox"\nconst a = <Checkbox.Group />`, options },
    ],
    invalid: [
      {
        code: `${drawer}const a = <MobileDrawer title="Menu"><Drawer.Body>Links</Drawer.Body></MobileDrawer>`,
        errors: [{ messageId: "missingRoot", data: { component: "Drawer", part: "Drawer.Body" } }],
      },
      {
        code: `${drawer}const a = <Sheet><Drawer.Header /><Drawer.Body /></Sheet>`,
        errors: [{ messageId: "missingRoot", data: { component: "Drawer", part: "Drawer.Header" } }],
      },
      {
        code: `import { Tabs } from "@isbatak/react-ui/tabs"\n${drawer}const a = <Drawer.Root><Tabs.Content value="a" /></Drawer.Root>`,
        errors: [{ messageId: "missingRoot", data: { component: "Tabs", part: "Tabs.Content" } }],
      },
      {
        code: `import { Checkbox } from "@isbatak/react-ui/checkbox"\nconst a = <Checkbox.Control />`,
        options,
        errors: [{ messageId: "missingRoot" }],
      },
    ],
  },
)
