<script lang="ts">
  import * as checkbox from "@zag-js/checkbox"
  import * as tabs from "@zag-js/tabs"
  import { Ark, createParts, locale, LocaleProvider } from "../../src/svelte"

  const Tabs = createParts(tabs, { root: "div", list: "div", trigger: "button", content: "div" }, [locale])
  const Checkbox = createParts(checkbox, { root: "label", control: "div" })

  const id = $props.id()
  const outside = Tabs.useMachine(() => ({ id, defaultValue: "a" }))
  let value = $state<string | null>("a")
  let checked = $state<checkbox.CheckedState>(false)
  let ref = $state<Element | null>(null)
</script>

<!-- Only for `svelte-check`: how the types read in a template. -->
<LocaleProvider locale="en-US">
  <Tabs.Root bind:value bind:ref onValueChange={(details) => details.value?.toUpperCase()} class={["a", { b: true }]}>
    <Tabs.Trigger value="a" onclick={(event) => event.currentTarget.click()}>
      {#snippet asChild(props)}<Ark as="a" href="/docs" {...props()}>Docs</Ark>{/snippet}
    </Tabs.Trigger>
    <Tabs.Content value="a">
      {#snippet render(props, state)}<div {...props()}>{state.selected}</div>{/snippet}
    </Tabs.Content>
    <Tabs.Context>{#snippet children(api)}{api.value?.length}{/snippet}</Tabs.Context>
  </Tabs.Root>
</LocaleProvider>
<Tabs.RootProvider value={outside}>{outside.api.value}</Tabs.RootProvider>
<Checkbox.Root bind:checked><Checkbox.Control /></Checkbox.Root>
