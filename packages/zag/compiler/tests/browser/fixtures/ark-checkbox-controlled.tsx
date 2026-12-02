import { Checkbox } from "@ark-ui/react/checkbox"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledCheckboxFixtureProps = FixtureProps & {
  initialChecked: Checkbox.CheckedState
  follow: boolean
}

export default function ArkControlledCheckboxFixture({
  log,
  initialChecked,
  follow,
}: ArkControlledCheckboxFixtureProps) {
  const [checked, setChecked] = useState(initialChecked)
  return (
    <div>
      <button type="button" onClick={() => setChecked(true)}>
        Check
      </button>
      <button type="button" onClick={() => setChecked("indeterminate")}>
        Indeterminate
      </button>
      <span data-testid="parent-checked">{String(checked)}</span>
      <Checkbox.Root
        id="checkbox"
        checked={checked}
        onCheckedChange={(details) => {
          log("onCheckedChange", details)
          if (follow) setChecked(details.checked)
        }}
      >
        <Checkbox.Context>
          {(api) => <span data-testid="api-checked">{String(api.checkedState)}</span>}
        </Checkbox.Context>
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Accept</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
    </div>
  )
}
