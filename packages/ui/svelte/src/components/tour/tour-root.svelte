<script module lang="ts">
  import { tour, type TourVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourRootProps = Omit<ComponentProps<typeof Tour.RootProvider>, "value"> &
    TourVariantProps & {
      /** The value of `useTour`. */
      tour: ReturnType<typeof Tour.useMachine>
    }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideTourStyles } from "./tour-styles"

  let { tour: value, ...props }: TourRootProps = $props()
  const [variantProps, localProps] = $derived(tour.splitVariantProps(props))
  const styles = $derived(tour(variantProps))
  provideTourStyles(() => styles)
</script>

<Tour.RootProvider {value} {...localProps} {...attachments(props)} />
