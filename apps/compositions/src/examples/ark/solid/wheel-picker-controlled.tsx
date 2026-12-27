import { css } from "styled-system/css"
import { wheelPicker as wheelPickerRecipe } from "styled-system/recipes"
import { WheelPicker } from "@isbatak/ark-wheel-picker/solid"
import { createSignal, For } from "solid-js"

const items = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
  { label: "Angular", value: "angular" },
  { label: "Svelte", value: "svelte" },
  { label: "Solid", value: "solid" },
]

const styles = wheelPickerRecipe()

const classes = {
  root: css({ display: "grid", gap: "4" }),
  actions: css({ display: "flex", justifyContent: "center", gap: "2" }),
  button: css({
    px: "3",
    py: "1.5",
    borderWidth: "1px",
    borderRadius: "l2",
    textStyle: "sm",
    cursor: "button",
    _hover: { bg: "bg.muted" },
  }),
  output: css({ color: "fg.muted", textStyle: "sm", textAlign: "center" }),
}

export function WheelPickerControlled() {
  const [value, setValue] = createSignal("react")

  return (
    <div class={classes.root}>
      <WheelPicker.Root
        items={items}
        value={value()}
        onValueChange={(details) => setValue(details.value)}
        class={styles.root}
      >
        <WheelPicker.Label class={styles.label}>Framework</WheelPicker.Label>
        <WheelPicker.Control class={styles.control}>
          <WheelPicker.Viewport class={styles.viewport}>
            <WheelPicker.ItemGroup class={styles.itemGroup}>
              <WheelPicker.Context>
                {(api) => (
                  <For keyed={false} each={api().rows}>
                    {(entry) => (
                      <WheelPicker.Item row={entry().row} class={styles.item}>
                        {entry().item.label}
                      </WheelPicker.Item>
                    )}
                  </For>
                )}
              </WheelPicker.Context>
            </WheelPicker.ItemGroup>
          </WheelPicker.Viewport>
          <WheelPicker.Highlight class={styles.highlight} />
        </WheelPicker.Control>
        <WheelPicker.HiddenInput />
      </WheelPicker.Root>
      <div class={classes.actions}>
        <button type="button" class={classes.button} onClick={() => setValue("react")}>
          React
        </button>
        <button type="button" class={classes.button} onClick={() => setValue("svelte")}>
          Svelte
        </button>
      </div>
      <output class={classes.output}>Value: {value()}</output>
    </div>
  )
}
