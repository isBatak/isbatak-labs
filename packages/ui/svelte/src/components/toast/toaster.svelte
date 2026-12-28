<script module lang="ts">
  import type { ComponentProps, Snippet } from "svelte"
  import type { CreateToasterReturn, ToastGroup, ToastOptions } from "./toast-parts"

  export type ToasterProps = Omit<ComponentProps<typeof ToastGroup.Group>, "asChild" | "children" | "dir" | "render"> &
    {
    /** The value of `createToaster`. */
    toaster: CreateToasterReturn
    dir?: "ltr" | "rtl" | undefined
    /** Renders each toast. */
    children?: Snippet<[ToastOptions]> | undefined
  }
</script>

<script lang="ts">
  import { css } from "@isbatak/panda-ds/css"
  import { Button } from "../button"
  import ToastActionTrigger from "./toast-action-trigger.svelte"
  import ToastBody from "./toast-body.svelte"
  import ToastCloseTrigger from "./toast-close-trigger.svelte"
  import ToastDescription from "./toast-description.svelte"
  import ToastIndicator from "./toast-indicator.svelte"
  import ToastList from "./toast-list.svelte"
  import { ToastGroup as Group } from "./toast-parts"
  import ToastRoot from "./toast-root.svelte"
  import ToastTitle from "./toast-title.svelte"

  let { ref = $bindable(null), toaster, dir, class: className, children, ...props }: ToasterProps = $props()
</script>

{#snippet defaultToast(toast: ToastOptions)}
  <ToastRoot>
    <ToastIndicator />
    <ToastBody>
      {#if toast.title}
        <ToastTitle>{toast.title}</ToastTitle>
      {/if}
      {#if toast.description}
        <ToastDescription>{toast.description}</ToastDescription>
      {/if}
    </ToastBody>
    {#if toast.action}
      <ToastActionTrigger>
        {#snippet asChild(triggerProps)}
          <Button {...triggerProps()} size="sm" variant="outline">{toast.action?.label}</Button>
        {/snippet}
      </ToastActionTrigger>
    {/if}
    {#if toast.closable !== false}
      <ToastCloseTrigger />
    {/if}
  </ToastRoot>
{/snippet}

<Group.Root store={toaster} {dir}>
  <Group.Group bind:ref {...props} class={[css({ zIndex: "toast" }), className]}>
    <ToastList children={children ?? defaultToast} />
  </Group.Group>
</Group.Root>
