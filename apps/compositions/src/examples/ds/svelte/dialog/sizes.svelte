<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { Dialog } from "@isbatak/svelte-ui/dialog"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { HStack } from "@isbatak/svelte-ui/stack"
</script>

<HStack gap="4">
  <Dialog.Root size="sm">
    <Dialog.Trigger>
      {#snippet asChild(props)}
        <Button {...props()} variant="outline">size sm</Button>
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
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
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
  <Dialog.Root size="md">
    <Dialog.Trigger>
      {#snippet asChild(props)}
        <Button {...props()} variant="outline">size md</Button>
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
            <p>Review the changes below before you publish them. Publishing makes them visible to everyone with access to the project.</p>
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
</HStack>
