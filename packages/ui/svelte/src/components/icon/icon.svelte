<script module lang="ts">
  import type { IconName } from "@isbatak/icons"
  import { icon, type IconVariantProps } from "@isbatak/panda-ds/recipes"
  import type { SVGAttributes } from "svelte/elements"

  export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "name">, IconVariantProps {
    unstyled?: boolean | undefined
    name: IconName
    ref?: SVGSVGElement | null
  }
</script>

<script lang="ts">
  import { getIconSprite } from "@isbatak/icons"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), name, unstyled, class: className, ...props }: IconProps = $props()
  const [variantProps, localProps] = $derived(icon.splitVariantProps(props))
</script>

<svg
  bind:this={ref}
  aria-hidden="true"
  data-name={name}
  {...localProps}
  {...attachments(props)}
  class={[!unstyled && icon(variantProps), className]}
>
  <use href="{getIconSprite()}#{name}" />
</svg>
