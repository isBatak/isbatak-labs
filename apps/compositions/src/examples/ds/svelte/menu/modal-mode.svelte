<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { Menu } from "@isbatak/svelte-ui/menu"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { css } from "styled-system/css"
</script>

<Menu.Root modalMode>
  <Menu.Trigger>
    {#snippet asChild(props)}
      <Button {...props()} variant="outline">Open as a sheet</Button>
    {/snippet}
  </Menu.Trigger>
  <Portal>
    <Menu.Backdrop />
    <Menu.Positioner>
      <Menu.Content>
        <Menu.CloseTrigger />
        <Menu.Item value="rename">Rename</Menu.Item>
        <Menu.Item value="duplicate">Duplicate</Menu.Item>
        <Menu.Item value="share">Share</Menu.Item>
        <Menu.Separator />
        <Menu.Item value="delete" class={css({ color: "fg.error" })}>Delete</Menu.Item>
      </Menu.Content>
    </Menu.Positioner>
  </Portal>
</Menu.Root>
