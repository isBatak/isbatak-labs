import { Tooltip } from "@ark-ui/react/tooltip"

import type { FixtureProps } from "../harness.tsx"

export interface ArkPairedTooltipFixtureProps extends FixtureProps {
  lazyMount?: boolean
  unmountOnExit?: boolean
}

export default function ArkPairedTooltipFixture({ log, lazyMount, unmountOnExit }: ArkPairedTooltipFixtureProps) {
  return (
    <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
      <button type="button">Outside</button>
      <Tooltip.Root
        id="tooltip"
        lazyMount={lazyMount}
        unmountOnExit={unmountOnExit}
        onOpenChange={(details) => log("onOpenChange", details)}
      >
        <Tooltip.Trigger>First</Tooltip.Trigger>
        <Tooltip.Positioner>
          <Tooltip.Arrow>
            <Tooltip.ArrowTip />
          </Tooltip.Arrow>
          <Tooltip.Content>First tip</Tooltip.Content>
        </Tooltip.Positioner>
      </Tooltip.Root>
    </div>
  )
}
