<script lang="ts">
  import type { View } from "./view.svelte.js"
  import Svg from "./svg.svelte"
  import { svgTags, voidTags } from "./tags.js"

  let { view }: { view: View } = $props()
</script>

{#snippet content()}{view.text ?? ""}{@render view.children?.(view.args)}{/snippet}

{#if !view.unmounted}
  {#if view.render}
    {@render view.render(view.propsFn!, view.state)}
  {:else if view.asChild}
    {@render view.asChild(view.propsFn!)}
  {:else if !view.tag}
    {@render content()}
  {:else if typeof view.tag !== "string"}
    <view.tag {...view.attrs}>{@render content()}</view.tag>
  {:else if voidTags.has(view.tag)}
    <svelte:element this={view.tag} {...view.attrs} />
  {:else if view.tag === "textarea"}
    <textarea {...view.attrs}></textarea>
  {:else if svgTags.has(view.tag)}
    <Svg tag={view.tag} attrs={view.attrs ?? {}} children={content} />
  {:else}
    <svelte:element this={view.tag} {...view.attrs}>{@render content()}</svelte:element>
  {/if}
{/if}
