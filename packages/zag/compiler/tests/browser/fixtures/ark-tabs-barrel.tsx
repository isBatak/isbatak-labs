import { LocaleProvider } from "@ark-ui/react/locale"
import { Tabs } from "./ark-barrels/index.ts"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkBarrelTabsFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Tabs.Root>, "id" | "children"> & {
    locale?: string
  }

export default function ArkBarrelTabsFixture({ log, locale = "en-US", ...props }: ArkBarrelTabsFixtureProps) {
  return (
    <LocaleProvider locale={locale}>
      <Tabs.Root
        id="tabs"
        defaultValue="a"
        onValueChange={(details) => log("onValueChange", details)}
        onFocusChange={(details) => log("onFocusChange", details)}
        {...props}
      >
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger value="b">B</Tabs.Trigger>
          <Tabs.Trigger value="c" disabled>
            C
          </Tabs.Trigger>
          <Tabs.Trigger value="d">D</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Content value="a">Panel A</Tabs.Content>
        <Tabs.Content value="b">Panel B</Tabs.Content>
        <Tabs.Content value="c">Panel C</Tabs.Content>
        <Tabs.Content value="d">Panel D</Tabs.Content>
      </Tabs.Root>
    </LocaleProvider>
  )
}
