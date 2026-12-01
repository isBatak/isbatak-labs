import { Caliper } from "@isbatak/ark-caliper/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledCaliperFixtureProps = FixtureProps & {
  initialOverlay: boolean
  follow: boolean
}

export default function ArkControlledCaliperFixture({ log, initialOverlay, follow }: ArkControlledCaliperFixtureProps) {
  const [overlay, setOverlay] = useState(initialOverlay)
  return (
    <div>
      <button type="button" onClick={() => setOverlay((value) => !value)}>
        Flip
      </button>
      <span data-testid="parent-overlay">{String(overlay)}</span>
      <Caliper.Root
        id="caliper"
        overlay={overlay}
        onOverlayChange={(details) => {
          log("onOverlayChange", details)
          if (follow) setOverlay(details.overlay)
        }}
      >
        <Caliper.OverlayTrigger />
        <Caliper.Frame>
          <Caliper.Subject>Subject</Caliper.Subject>
          <Caliper.Dimension span={{ size: 10 }}>
            <Caliper.DimensionLabel>10</Caliper.DimensionLabel>
          </Caliper.Dimension>
        </Caliper.Frame>
      </Caliper.Root>
    </div>
  )
}
