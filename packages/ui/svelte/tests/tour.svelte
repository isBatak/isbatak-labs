<script lang="ts">
  import { Tour, useTour } from "../src/components/tour"

  const id = $props.id()
  const tour = useTour({
    id,
    steps: [
      { id: "one", type: "dialog", title: "First", description: "", actions: [{ label: "Next", action: "next" }] },
      { id: "two", type: "dialog", title: "Second", description: "", actions: [{ label: "Back", action: "previous" }] },
    ],
  })
</script>

<button type="button" onclick={() => tour.api.start()}>Start</button>
<Tour.Root {tour}>
  <Tour.Positioner>
    <Tour.Content>
      <Tour.Title />
      <Tour.Actions>
        {#snippet children(actions)}
          {#each actions as action (action.label)}
            <Tour.ActionTrigger {action} />
          {/each}
        {/snippet}
      </Tour.Actions>
    </Tour.Content>
  </Tour.Positioner>
</Tour.Root>
