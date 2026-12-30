import { Icon } from "@isbatak/solid-ui/icon"
import { ToggleGroup } from "@isbatak/solid-ui/toggle-group"
import { Toolbar } from "@isbatak/solid-ui/toolbar"

export function ToolbarWithToggleGroupDemo() {
  return (
    <Toolbar.Root aria-label="Formatting">
      <Toolbar.Context>
        {(toolbar) => (
          <ToggleGroup.Root
            multiple
            defaultValue={["bold"]}
            toolbar={toolbar()}
            aria-label="Text style"
            unstyled
            display="flex"
            gap="1"
          >
            <Toolbar.Item
              value="bold"
              asChild={(props) => (
                <ToggleGroup.Item {...props()} value="bold" aria-label="Bold" unstyled>
                  <Icon name="bold" />
                </ToggleGroup.Item>
              )}
            />
            <Toolbar.Item
              value="italic"
              asChild={(props) => (
                <ToggleGroup.Item {...props()} value="italic" aria-label="Italic" unstyled>
                  <Icon name="italic" />
                </ToggleGroup.Item>
              )}
            />
            <Toolbar.Item
              value="underline"
              asChild={(props) => (
                <ToggleGroup.Item {...props()} value="underline" aria-label="Underline" unstyled>
                  <Icon name="underline" />
                </ToggleGroup.Item>
              )}
            />
          </ToggleGroup.Root>
        )}
      </Toolbar.Context>
      <Toolbar.Separator />
      <Toolbar.Item value="link" aria-label="Add link">
        <Icon name="link" />
      </Toolbar.Item>
    </Toolbar.Root>
  )
}
