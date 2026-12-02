import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledToggleGroupFixtureProps = FixtureProps & {
  initialValue: string[]
  follow: boolean
}

export default function ArkControlledToggleGroupFixture({
  log,
  initialValue,
  follow,
}: ArkControlledToggleGroupFixtureProps) {
  const [value, setValue] = useState(initialValue)
  return (
    <div>
      <button type="button" onClick={() => setValue(["italic"])}>
        Parent italic
      </button>
      <span data-testid="parent-value">{value.join(",")}</span>
      <ToggleGroup.Root
        id="toggle-group"
        value={value}
        onValueChange={(details) => {
          log("onValueChange", details)
          if (follow) setValue(details.value)
        }}
      >
        <ToggleGroup.Context>{(api) => <span data-testid="api-value">{api.value.join(",")}</span>}</ToggleGroup.Context>
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
        <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
      </ToggleGroup.Root>
    </div>
  )
}
