import { createParts, definePrimitive, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/file-upload"
import type { NormalizeProps, PropTypes } from "@zag-js/types"

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return { ...api, getItemState: (props: machine.ItemProps) => ({ ...api.getItemState(props), file: props.file }) }
}

export const FileUpload = createParts(
  definePrimitive({ anatomy: machine.anatomy, machine: machine.machine, props: machine.props, connect }),
  {
    root: "div",
    label: "label",
    dropzone: { tag: "div", props: ["disableClick"] },
    trigger: "button",
    clearTrigger: "button",
    itemGroup: { tag: "ul", props: ["type"], scope: true },
    item: { tag: "li", props: machine.itemProps, scope: true, from: "itemGroup" },
    itemPreview: { tag: "div", from: "item" },
    itemPreviewImage: { tag: "img", props: ["url"], from: "item" },
    itemName: { tag: "div", from: "item" },
    itemSizeText: { tag: "div", from: "item" },
    itemRemoveTrigger: { tag: "button", from: "item" },
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)
