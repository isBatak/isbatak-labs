import { Popover } from "@ark-ui/react/popover"
import { Portal } from "@ark-ui/react/portal"

import type { FixtureProps } from "./types.ts"

function PopoverInstance({ onEvent }: Pick<FixtureProps, "onEvent">) {
  return (
    <div>
      <Popover.Root
        onOpenChange={() => onEvent("popover.onOpenChange")}
        onEscapeKeyDown={() => onEvent("popover.onEscapeKeyDown")}
        onInteractOutside={() => onEvent("popover.onInteractOutside")}
      >
        <Popover.Trigger>
          Edit
          <Popover.Indicator />
        </Popover.Trigger>
        <Portal>
          <Popover.Positioner>
            <Popover.Arrow>
              <Popover.ArrowTip />
            </Popover.Arrow>
            <Popover.Content>
              <Popover.Title>Edit row</Popover.Title>
              <Popover.Description>Rename the row and save.</Popover.Description>
              <input aria-label="Name" />
              <Popover.CloseTrigger>Close</Popover.CloseTrigger>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    </div>
  )
}

export default function PopoverArkFixture({ count, onEvent }: FixtureProps) {
  return (
    <div data-fixture="popover-ark">
      <button type="button">Outside</button>
      {Array.from({ length: count }, (_, index) => (
        <PopoverInstance key={index} onEvent={onEvent} />
      ))}
    </div>
  )
}
