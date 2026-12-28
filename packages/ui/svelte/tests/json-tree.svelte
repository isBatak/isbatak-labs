<script lang="ts">
  import { JsonTreeView, useJsonTreeView } from "../src/components/json-tree-view"

  const id = $props.id()
  const tree = useJsonTreeView({ id, data: { deep: { er: 1 } }, defaultExpandedDepth: 2 })
</script>

<output>{tree.api.expandedValue.length}</output>
<JsonTreeView.RootProvider value={tree}>
  <JsonTreeView.Tree />
</JsonTreeView.RootProvider>
