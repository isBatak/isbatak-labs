<script module lang="ts">
  import type { Snippet } from "svelte"

  import type { RatingGroupIconProps } from "./rating-group-item-indicator.svelte"
  import type { RatingGroupItemProps } from "./rating-group-item.svelte"

  export type RatingGroupItemsProps = Omit<RatingGroupItemProps, "index"> & {
    icon?: Snippet<[RatingGroupIconProps]> | undefined
  }
</script>

<script lang="ts">
  import { RatingGroup } from "./rating-group-parts"

  import RatingGroupItem from "./rating-group-item.svelte"
  import RatingGroupItemIndicator from "./rating-group-item-indicator.svelte"

  let { icon, ...props }: RatingGroupItemsProps = $props()
  const ratingGroup = RatingGroup.useContext()!
</script>

{#each ratingGroup.api.items as index (index)}
  <RatingGroupItem {index} {...props}>
    <RatingGroupItemIndicator {icon} />
  </RatingGroupItem>
{/each}
