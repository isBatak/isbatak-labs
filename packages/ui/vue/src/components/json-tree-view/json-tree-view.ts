import {
  getAccessibleDescription,
  getRootNode,
  type JsonNode,
  type JsonNodeHastElement,
  type JsonNodePreviewOptions,
  jsonNodeToElement,
  keyPathToKey,
  nodeToString,
  nodeToValue,
} from "@zag-js/utils/json-tree"
import * as treeView from "@zag-js/tree-view"
import {
  type Component,
  computed,
  type ComputedRef,
  defineComponent,
  h,
  inject,
  type InjectionKey,
  type MaybeRefOrGetter,
  provide,
  toValue,
  type VNodeChild,
} from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { jsonTreeView } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon"
import { TreeView } from "../tree-view/tree-view-parts"

interface JsonTreeViewOptions extends Partial<JsonNodePreviewOptions> {
  /** Whether to put quotes around the keys. */
  quotesOnKeys?: boolean | undefined
}

interface JsonTreeViewDataProps extends JsonTreeViewOptions {
  /** The value to show. */
  data: unknown
  /** How many levels start expanded. */
  defaultExpandedDepth?: number | undefined
}

export type UseJsonTreeViewProps = Omit<Partial<treeView.Props>, "collection"> & JsonTreeViewDataProps

export type UseJsonTreeViewReturn = ReturnType<typeof TreeView.useMachine> & {
  options: ComputedRef<JsonTreeViewOptions>
}

const OptionsKey: InjectionKey<ComputedRef<JsonTreeViewOptions>> = Symbol("JsonTreeView options")

const scope = { "data-scope": "json-tree-view" }

function useJsonTree(props: () => JsonTreeViewDataProps) {
  const collection = computed(() =>
    treeView.collection<JsonNode>({ nodeToValue, nodeToString, rootNode: getRootNode(props().data) }),
  )
  const defaultExpandedValue = computed(() => {
    const values: string[] = []
    const tree = collection.value
    const depth = props().defaultExpandedDepth ?? 1
    tree.visit({
      onEnter(node, indexPath) {
        if (indexPath.length === 0) return
        if (tree.isBranchNode(node) && indexPath.length <= depth) values.push(tree.getNodeValue(node))
      },
    })
    return values
  })
  const options = computed(() => {
    const { quotesOnKeys, maxPreviewItems, collapseStringsAfterLength, groupArraysAfterLength, showNonenumerable } =
      props()
    const all = { quotesOnKeys, maxPreviewItems, collapseStringsAfterLength, groupArraysAfterLength, showNonenumerable }
    return Object.fromEntries(Object.entries(all).filter(([, value]) => value !== undefined)) as JsonTreeViewOptions
  })
  const treeProps = computed(() => ({
    defaultExpandedValue: defaultExpandedValue.value,
    typeahead: false,
    collection: collection.value as unknown as treeView.Props["collection"],
  }))
  return { options, treeProps }
}

export function useJsonTreeView(props: MaybeRefOrGetter<UseJsonTreeViewProps>): UseJsonTreeViewReturn {
  const { options, treeProps } = useJsonTree(() => toValue(props))
  return {
    ...TreeView.useMachine(() => ({ ...toValue(props), ...treeProps.value, ...ownTreeProps(toValue(props)) })),
    options,
  }
}

/** The tree props that are set, so one left `undefined` keeps our default. */
function ownTreeProps({ defaultExpandedValue, typeahead }: UseJsonTreeViewProps) {
  return {
    ...(defaultExpandedValue !== undefined && { defaultExpandedValue }),
    ...(typeahead !== undefined && { typeahead }),
  }
}

const JsonTreeRoot = defineComponent({
  name: "JsonTreeRoot",
  inheritAttrs: false,
  props: {
    data: { type: null, required: true },
    defaultExpandedDepth: Number,
    quotesOnKeys: { type: Boolean, default: undefined },
    maxPreviewItems: Number,
    collapseStringsAfterLength: Number,
    groupArraysAfterLength: Number,
    showNonenumerable: { type: Boolean, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const { options, treeProps } = useJsonTree(() => props)
    provide(OptionsKey, options)
    return () => h(TreeView.Root as Component, { ...scope, ...treeProps.value, ...attrs }, slots)
  },
}) as unknown as Component<
  Omit<ComponentProps<typeof TreeView.Root>, "collection" | keyof JsonTreeViewDataProps> & JsonTreeViewDataProps
>

const JsonTreeRootProvider = defineComponent({
  name: "JsonTreeRootProvider",
  inheritAttrs: false,
  props: { value: { type: Object, required: true } },
  setup(props, { attrs, slots }) {
    provide(
      OptionsKey,
      computed(() => (props.value as UseJsonTreeViewReturn).options.value),
    )
    return () => h(TreeView.RootProvider as Component, { ...scope, ...attrs, value: props.value }, slots)
  },
}) as unknown as Component<
  Omit<ComponentProps<typeof TreeView.RootProvider>, "value"> & { value: UseJsonTreeViewReturn }
>

const JsonTree = defineComponent({
  name: "JsonTree",
  inheritAttrs: false,
  props: { indentGuide: Boolean },
  setup(props, { attrs, slots }) {
    const { api } = TreeView.useContext()!
    const options = inject(
      OptionsKey,
      computed<JsonTreeViewOptions>(() => ({})),
    )

    const renderKey = (node: JsonNode) => {
      const key = keyPathToKey(node.keyPath)
      return [
        h("span", { "data-kind": "key", "data-non-enumerable": node.isNonEnumerable ? "" : undefined }, [
          options.value.quotesOnKeys ? `"${key}"` : key,
        ]),
        h("span", { "data-kind": "colon" }, ": "),
      ]
    }

    const renderValue = (node: JsonNodeHastElement): VNodeChild => {
      if (node.type === "text") return slots.renderValue ? slots.renderValue({ node }) : node.value
      const { root, nodeType, kind } = node.properties
      return h(
        node.tagName,
        { "data-root": root ? "" : undefined, "data-type": nodeType, "data-kind": kind },
        node.children.map(renderValue),
      )
    }

    const renderIndentGuide = () =>
      slots.indentGuide ? slots.indentGuide() : props.indentGuide ? h(TreeView.IndentGuide) : null

    const renderNode = (node: JsonNode, indexPath: number[]): VNodeChild =>
      h(TreeView.NodeProvider as Component, { key: indexPath.join("."), node, indexPath }, () => {
        const isBranch = api.value.collection.isBranchNode(node as unknown as treeView.TreeNode)
        const row = h(
          TreeView.Node as Component,
          {
            ...scope,
            "aria-label": getAccessibleDescription(node),
            "data-line": indexPath.reduce((sum, index) => sum + index, 1),
            style: { "--line-length": indexPath.length - 1 },
          },
          () =>
            h(TreeView.Cell as Component, scope, () => [
              isBranch
                ? h(
                    TreeView.NodeIndicator as Component,
                    { ...scope, type: "expanded" },
                    () => slots.arrow?.() ?? h(Icon, { name: "chevron-right" }),
                  )
                : null,
              h(TreeView.NodeText as Component, scope, () => [
                keyPathToKey(node.keyPath, { excludeRoot: true }) ? renderKey(node) : null,
                renderValue(jsonNodeToElement(node, options.value)),
              ]),
            ]),
        )
        if (!isBranch) return row
        return h(TreeView.NodeGroup as Component, scope, () => [
          row,
          h(TreeView.NodeGroupContent as Component, scope, () => [
            renderIndentGuide(),
            node.children?.map((child, index) => renderNode(child, [...indexPath, index])),
          ]),
        ])
      })

    return () => {
      const { collection } = api.value
      const nodes = collection.getNodeChildren(collection.rootNode) as unknown as JsonNode[]
      return h(TreeView.Tree as Component, { ...scope, ...attrs }, () =>
        nodes.map((node, index) => renderNode(node, [index])),
      )
    }
  },
}) as unknown as Component<ComponentProps<typeof TreeView.Tree> & { indentGuide?: boolean | undefined }>

const { withProvider, withContext } = createSlotRecipeContext(jsonTreeView)

export const JsonTreeViewRoot = withProvider(JsonTreeRoot, "root")
export type JsonTreeViewRootProps = ComponentProps<typeof JsonTreeViewRoot>

export const JsonTreeViewRootProvider = withProvider(JsonTreeRootProvider, "root")
export type JsonTreeViewRootProviderProps = ComponentProps<typeof JsonTreeViewRootProvider>

export const JsonTreeViewTree = withContext(JsonTree, "tree")
export type JsonTreeViewTreeProps = ComponentProps<typeof JsonTreeViewTree>
