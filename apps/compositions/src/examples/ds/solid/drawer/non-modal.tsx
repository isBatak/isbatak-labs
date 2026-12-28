import { Button } from "@isbatak/solid-ui/button"
import { Drawer } from "@isbatak/solid-ui/drawer"
import { Portal } from "@solidjs/web"

export function DrawerNonModalDemo() {
  return (
    <Drawer.Root modal={false}>
      <Drawer.Trigger asChild={(props) => <Button {...props()}>Open non-modal drawer</Button>} />
      <Portal>
        <Drawer.Positioner>
          <Drawer.Content>
            <Drawer.Header>
              <Drawer.Title>Non-modal</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>
              <Drawer.Description>
                The page behind stays interactive. Scroll it or select text while this drawer is open.
              </Drawer.Description>
            </Drawer.Body>
            <Drawer.CloseTrigger />
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}
