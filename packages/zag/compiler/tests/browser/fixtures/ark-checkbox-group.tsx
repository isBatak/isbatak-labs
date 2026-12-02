import { Checkbox } from "@ark-ui/react/checkbox"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkCheckboxGroupFixtureProps = FixtureProps & Omit<ComponentProps<typeof Checkbox.Group>, "children">

export default function ArkCheckboxGroupFixture({ log, ...props }: ArkCheckboxGroupFixtureProps) {
  return (
    <Checkbox.Group name="fruit" onValueChange={(value) => log("onValueChange", value)} {...props}>
      <Checkbox.Root id="apple" value="apple">
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Apple</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
      <Checkbox.Root id="banana" value="banana">
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Banana</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
      <Checkbox.Root id="cherry" value="cherry">
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Cherry</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
    </Checkbox.Group>
  )
}
