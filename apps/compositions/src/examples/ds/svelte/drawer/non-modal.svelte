<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { Drawer } from "@isbatak/svelte-ui/drawer"
  import { Portal } from "@isbatak/svelte-ui/portal"
</script>

<Drawer.Root modal={false}>
  <Drawer.Trigger>
    {#snippet asChild(props)}
      <Button {...props()}>Open non-modal drawer</Button>
    {/snippet}
  </Drawer.Trigger>
  <Portal>
    <Drawer.Positioner>
      <Drawer.Content>
        <Drawer.Header>
          <Drawer.Title>Non-modal</Drawer.Title>
        </Drawer.Header>
        <Drawer.Body>
          <Drawer.Description>The page behind stays interactive. Scroll it or select text while this drawer is open.</Drawer.Description>
        </Drawer.Body>
        <Drawer.CloseTrigger />
      </Drawer.Content>
    </Drawer.Positioner>
  </Portal>
</Drawer.Root>
