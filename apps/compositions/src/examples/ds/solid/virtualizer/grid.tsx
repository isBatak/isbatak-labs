import { GridVirtualizer, useGridVirtualizer } from "@isbatak/solid-ui/virtualizer"
import { For } from "solid-js"

export function VirtualizerGridDemo() {
  const virtualizer = useGridVirtualizer({
    observeScrollElementSize: true,
    rowCount: 1000,
    columnCount: 50,
    estimatedRowSize: () => 40,
    estimatedColumnSize: () => 120,
  })

  return (
    <GridVirtualizer.Root value={virtualizer} striped h="96" maxW="4xl">
      <GridVirtualizer.Content>
        <For keyed={false} each={virtualizer.getVirtualRows()}>
          {(row) => (
            <GridVirtualizer.Row row={row()}>
              <For keyed={false} each={row().columns}>
                {(column) => (
                  <GridVirtualizer.Cell column={column()}>
                    R{row().row + 1}C{column().column + 1}
                  </GridVirtualizer.Cell>
                )}
              </For>
            </GridVirtualizer.Row>
          )}
        </For>
      </GridVirtualizer.Content>
    </GridVirtualizer.Root>
  )
}
