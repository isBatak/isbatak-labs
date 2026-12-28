<script module lang="ts">
  import type { HTMLProps, PolymorphicProps } from "@isbatak/ark-kit/svelte"

  export type BreadcrumbCurrentLinkProps = HTMLProps<"span"> &
    PolymorphicProps & { unstyled?: boolean | undefined; ref?: Element | null }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { useBreadcrumbStyles } from "./breadcrumb-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: BreadcrumbCurrentLinkProps = $props()
  const styles = useBreadcrumbStyles()
</script>

<Ark as="span" bind:ref role="link" aria-current="page" aria-disabled="true" {...props} data-slot="currentLink" class={[!unstyled && styles().currentLink, className]} />
