import { createParts, definePrimitive, eachCollapsible, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/tree-view"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { defineComponent } from "vue"

const NodeProvider = defineComponent({
  name: "TreeViewNodeProvider",
  inheritAttrs: false,
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})

const primitive = definePrimitive({
  ...machine,
  connect: <T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) => {
    const api = machine.connect(service, normalize)
    return {
      ...api,
      getNodeProviderProps: (_props: machine.NodeProps) => ({}),
      getNodeProviderState: api.getNodeState,
      getCellProps: api.getNodeCellProps,
    }
  },
})

/** The unstyled parts, which the JSON tree view builds on too. */
export const TreeView = createParts(
  primitive,
  {
    root: "div",
    label: "h3",
    tree: "div",
    nodeProvider: { tag: NodeProvider, props: machine.itemProps, scope: true },
    node: { tag: "div", from: "nodeProvider" },
    nodeGroup: { tag: "div", from: "nodeProvider" },
    nodeGroupContent: { tag: "div", from: "nodeProvider" },
    nodeExpandTrigger: { tag: "div", from: "nodeProvider" },
    nodeIndicator: { tag: "div", from: "nodeProvider", props: ["type"] },
    nodeText: { tag: "span", from: "nodeProvider" },
    nodeCheckbox: { tag: "span", from: "nodeProvider" },
    nodeRenameInput: { tag: "input", from: "nodeProvider" },
    indentGuide: { tag: "div", from: "nodeProvider" },
    cell: { tag: "div", from: "nodeProvider" },
  },
  [
    locale,
    environment,
    eachCollapsible({
      item: "nodeGroup",
      content: "nodeGroupContent",
      open: (api, node) => api.getNodeState(node).expanded,
    }),
  ],
)
