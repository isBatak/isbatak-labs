<script lang="ts">
  import { type HotkeyStore, useHotkeys, type UseHotkeysCommand } from "../src/components/hotkeys"

  let { commands, store }: { commands: UseHotkeysCommand[]; store: HotkeyStore } = $props()
  useHotkeys(() => ({ commands, store }))
</script>
