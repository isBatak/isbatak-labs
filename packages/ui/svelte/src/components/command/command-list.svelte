<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandListProps = ComponentProps<typeof Combobox.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { attachments } from "../../utils/attachments"
  import { useCommandStyles } from "./command-context"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CommandListProps = $props()
  const styles = useCommandStyles()
  const combobox = Combobox.useContext()!
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(combobox.api.getContentProps(), props)}
  {...attachments(props)}
  data-slot="list"
  class={[!unstyled && styles().list, className]}
/>
