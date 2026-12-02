import { Accordion } from "@ark-ui/react/accordion"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledAccordionFixtureProps = FixtureProps & {
  initialValue: string[]
  follow: boolean
  multiple?: boolean
}

export default function ArkControlledAccordionFixture({
  log,
  initialValue,
  follow,
  multiple,
}: ArkControlledAccordionFixtureProps) {
  const [value, setValue] = useState(initialValue)
  return (
    <div>
      <button type="button" onClick={() => setValue(["c"])}>
        Set C
      </button>
      <button type="button" onClick={() => setValue([])}>
        Clear
      </button>
      <span data-testid="parent-value">{value.join(",")}</span>
      <Accordion.Root
        id="accordion"
        value={value}
        multiple={multiple}
        collapsible
        onValueChange={(details) => {
          log("onValueChange", details)
          if (follow) setValue(details.value)
        }}
        onFocusChange={(details) => log("onFocusChange", details)}
      >
        <Accordion.Context>{(api) => <span data-testid="api-value">{api.value.join(",")}</span>}</Accordion.Context>
        <Accordion.Item value="a">
          <Accordion.ItemTrigger>A</Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel A</Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="b">
          <Accordion.ItemTrigger>B</Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel B</Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="c">
          <Accordion.ItemTrigger>C</Accordion.ItemTrigger>
          <Accordion.ItemContent>Panel C</Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </div>
  )
}
