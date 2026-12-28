<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { Dialog } from "@isbatak/svelte-ui/dialog"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { Stack } from "@isbatak/svelte-ui/stack"
</script>

<Dialog.Root scrollBehavior="outside">
  <Dialog.Trigger>
    {#snippet asChild(props)}
      <Button {...props()} variant="outline">Outside scroll</Button>
    {/snippet}
  </Dialog.Trigger>
  <Portal>
    <Dialog.Backdrop />
    <Dialog.Positioner>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Publish changes</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <Stack gap="4">
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
          </Stack>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.ActionTrigger>
            {#snippet asChild(props)}
              <Button {...props()} variant="outline">Cancel</Button>
            {/snippet}
          </Dialog.ActionTrigger>
          <Button>Publish</Button>
        </Dialog.Footer>
        <Dialog.CloseTrigger />
      </Dialog.Content>
    </Dialog.Positioner>
  </Portal>
</Dialog.Root>
