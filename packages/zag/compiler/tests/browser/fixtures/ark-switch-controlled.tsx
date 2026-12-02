import { Switch } from "@ark-ui/react/switch"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledSwitchFixtureProps = FixtureProps & {
  initialChecked: boolean
  follow: boolean
}

export default function ArkControlledSwitchFixture({ log, initialChecked, follow }: ArkControlledSwitchFixtureProps) {
  const [checked, setChecked] = useState(initialChecked)
  return (
    <div>
      <button type="button" onClick={() => setChecked((current) => !current)}>
        Flip
      </button>
      <span data-testid="parent-checked">{String(checked)}</span>
      <Switch.Root
        id="switch"
        checked={checked}
        onCheckedChange={(details) => {
          log("onCheckedChange", details)
          if (follow) setChecked(details.checked)
        }}
      >
        <Switch.Context>{(api) => <span data-testid="api-checked">{String(api.checked)}</span>}</Switch.Context>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>Notify</Switch.Label>
        <Switch.HiddenInput />
      </Switch.Root>
    </div>
  )
}
