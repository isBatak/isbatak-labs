import type { MaybeGetter } from "@isbatak/ark-kit/svelte"
import * as treeView from "@zag-js/tree-view"
import { getRootNode, type JsonNode, nodeToString, nodeToValue } from "@zag-js/utils/json-tree"
import { TreeView } from "../tree-view/tree-view-parts"
import type { JsonTreeViewOptions } from "./json-tree-view-options"

export interface JsonTreeViewDataProps extends JsonTreeViewOptions {
  /** The value to show. */
  data: unknown
  /** How many levels start expanded. */
  defaultExpandedDepth?: number | undefined
}

export type UseJsonTreeViewProps = Omit<treeView.Props, "collection"> & JsonTreeViewDataProps

export type UseJsonTreeViewReturn = ReturnType<typeof TreeView.useMachine> & { readonly options: JsonTreeViewOptions }

/** The tree's props and the preview options for a value. */
export function useJsonTree(props: () => JsonTreeViewDataProps) {
  const collection = $derived(
    treeView.collection<JsonNode>({ nodeToValue, nodeToString, rootNode: getRootNode(props().data) }),
  )
  const treeProps = $derived.by(() => {
    const depth = props().defaultExpandedDepth ?? 1
    const defaultExpandedValue: string[] = []
    collection.visit({
      onEnter(node, indexPath) {
        if (indexPath.length === 0 || indexPath.length > depth || !collection.isBranchNode(node)) return
        defaultExpandedValue.push(collection.getNodeValue(node))
      },
    })
    return {
      defaultExpandedValue,
      typeahead: false,
      collection: collection as unknown as treeView.Props["collection"],
    }
  })
  const options = $derived.by(() => {
    const { quotesOnKeys, maxPreviewItems, collapseStringsAfterLength, groupArraysAfterLength, showNonenumerable } =
      props()
    return defined({
      quotesOnKeys,
      maxPreviewItems,
      collapseStringsAfterLength,
      groupArraysAfterLength,
      showNonenumerable,
    })
  })
  return {
    get treeProps() {
      return treeProps
    },
    get options(): JsonTreeViewOptions {
      return options
    },
  }
}

export function useJsonTreeView(props: MaybeGetter<UseJsonTreeViewProps>): UseJsonTreeViewReturn {
  const read = () => (typeof props === "function" ? props() : props)
  const tree = useJsonTree(read)
  const scope = TreeView.useMachine(() => {
    const { defaultExpandedValue, typeahead, ...rest } = read()
    return { ...rest, ...tree.treeProps, ...defined({ defaultExpandedValue, typeahead }) }
  })
  return {
    get api() {
      return scope.api
    },
    service: scope.service,
    get options() {
      return tree.options
    },
  }
}

const defined = <T extends object>(props: T) =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined)) as Partial<T>
