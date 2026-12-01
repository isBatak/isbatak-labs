import { Caliper } from "@isbatak/ark-caliper/react"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkCaliperFixtureProps = FixtureProps & Omit<ComponentProps<typeof Caliper.Root>, "id" | "children">

export default function ArkCaliperFixture({ log, ...props }: ArkCaliperFixtureProps) {
  return (
    <div>
      <Caliper.Root id="caliper" onOverlayChange={(details) => log("onOverlayChange", details)} {...props}>
        <Caliper.OverlayTrigger />
        <Caliper.Canvas>
          <Caliper.Frame magnify={2}>
            <Caliper.Subject>Subject</Caliper.Subject>
            <Caliper.Outline spanX={{ start: 0, size: 24 }} spanY={{ start: 0, size: 24 }} />
            <Caliper.Hatch spanX={{ start: 0, size: 4 }} />
            <Caliper.Dimension span={{ start: 0, end: 24 }} placement="top">
              <Caliper.DimensionLabel>24</Caliper.DimensionLabel>
            </Caliper.Dimension>
            <Caliper.Callout anchors={[{ x: 4, y: 4 }]} to={{ x: 40, y: 4 }}>
              <Caliper.CalloutLabel>
                <Caliper.CalloutTitle>Title</Caliper.CalloutTitle>
                <Caliper.CalloutDescription>Description</Caliper.CalloutDescription>
              </Caliper.CalloutLabel>
            </Caliper.Callout>
            <Caliper.IconGrid spanX={{ start: 0, size: 24 }} spanY={{ start: 0, size: 24 }} />
          </Caliper.Frame>
          <Caliper.Legend>
            <Caliper.LegendItem>
              <Caliper.LegendSwatch kind="hatch" />
              Padding
            </Caliper.LegendItem>
          </Caliper.Legend>
        </Caliper.Canvas>
        <Caliper.Caption>Caption</Caliper.Caption>
      </Caliper.Root>
      <Caliper.Legend>
        <Caliper.LegendItem>
          <Caliper.LegendSwatch />
          Outside root
        </Caliper.LegendItem>
      </Caliper.Legend>
    </div>
  )
}
