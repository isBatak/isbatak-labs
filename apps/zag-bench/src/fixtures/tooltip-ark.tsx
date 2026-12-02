import { Tooltip } from "@ark-ui/react/tooltip"

import type { FixtureProps } from "./types.ts"

function TooltipInstance({ index, onEvent }: Pick<FixtureProps, "onEvent"> & { index: number }) {
  return (
    <div>
      <Tooltip.Root onOpenChange={() => onEvent("tooltip.onOpenChange")}>
        <Tooltip.Trigger>Row {index + 1}</Tooltip.Trigger>
        <Tooltip.Positioner>
          <Tooltip.Arrow>
            <Tooltip.ArrowTip />
          </Tooltip.Arrow>
          <Tooltip.Content>Details for row {index + 1}</Tooltip.Content>
        </Tooltip.Positioner>
      </Tooltip.Root>
    </div>
  )
}

export default function TooltipArkFixture({ count, onEvent }: FixtureProps) {
  return (
    <div data-fixture="tooltip-ark" style={{ display: "flex", flexWrap: "wrap", gap: "24px", padding: "40px" }}>
      <button type="button">Outside</button>
      {Array.from({ length: count }, (_, index) => (
        <TooltipInstance key={index} index={index} onEvent={onEvent} />
      ))}
    </div>
  )
}
