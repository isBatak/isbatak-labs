import { Select } from "@ark-ui/react/select"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"
import { bosch, bruegel, goya, painters, vermeer } from "./select.tsx"

export type ArkControlledSelectFixtureProps = FixtureProps & {
  initialValue: string[]
  initialOpen: boolean
  follow: boolean
}

export default function ArkControlledSelectFixture({
  log,
  initialValue,
  initialOpen,
  follow,
}: ArkControlledSelectFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const [open, setOpen] = useState(initialOpen)
  return (
    <div>
      <button type="button" onClick={() => setValue(["vermeer"])}>
        Parent Vermeer
      </button>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        Parent toggle
      </button>
      <span data-testid="parent-value">{JSON.stringify(value)}</span>
      <Select.Root
        id="select"
        collection={painters}
        value={value}
        open={open}
        onValueChange={(details) => {
          log("onValueChange", details)
          if (follow) setValue(details.value)
        }}
        onOpenChange={(details) => {
          log("onOpenChange", details)
          if (follow) setOpen(details.open)
        }}
      >
        <Select.Label>Painter</Select.Label>
        <Select.Trigger>
          <Select.ValueText placeholder="Pick a painter" />
        </Select.Trigger>
        <Select.Positioner>
          <Select.Content>
            <Select.Item item={bosch}>Bosch</Select.Item>
            <Select.Item item={bruegel}>Bruegel</Select.Item>
            <Select.Item item={goya}>Goya</Select.Item>
            <Select.Item item={vermeer}>Vermeer</Select.Item>
          </Select.Content>
        </Select.Positioner>
      </Select.Root>
    </div>
  )
}
