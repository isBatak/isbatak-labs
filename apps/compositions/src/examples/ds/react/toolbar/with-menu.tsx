import { Icon } from "@isbatak/react-ui/icon"
import { Menu } from "@isbatak/react-ui/menu"
import { Portal } from "@isbatak/react-ui/portal"
import { Toolbar } from "@isbatak/react-ui/toolbar"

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
        <Menu.Trigger asChild>
          <Toolbar.Item value="share">
            Share
            <Icon name="chevron-down" />
          </Toolbar.Item>
        </Menu.Trigger>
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
