import { Icon } from "@isbatak/solid-ui/icon"
import { Menu } from "@isbatak/solid-ui/menu"
import { Toolbar } from "@isbatak/solid-ui/toolbar"
import { Portal } from "@solidjs/web"

export function ToolbarWithMenuDemo() {
  return (
    <Toolbar.Root aria-label="Editor">
      <Toolbar.Item value="copy" aria-label="Copy">
        <Icon name="copy" />
      </Toolbar.Item>
      <Toolbar.Item value="download" aria-label="Download">
        <Icon name="download" />
      </Toolbar.Item>
      <Toolbar.Separator />
      <Menu.Root>
        <Menu.Trigger
          asChild={(props) => (
            <Toolbar.Item {...props()} value="share">
              Share
              <Icon name="chevron-down" />
            </Toolbar.Item>
          )}
        />
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              <Menu.Item value="email">Email</Menu.Item>
              <Menu.Item value="link">Copy link</Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Toolbar.Root>
  )
}
