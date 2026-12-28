import { dataAttr } from "@zag-js/dom-query"
import { styled } from "@isbatak/solid-ui/jsx"
import { group } from "@isbatak/panda-ds/recipes"
import type { ComponentProps } from "@solidjs/web"
import { children, createRenderEffect, omit } from "solid-js"

const StyledGroup = styled("div", group)

export interface GroupProps extends ComponentProps<typeof StyledGroup> {
  skip?: ((child: HTMLElement) => boolean | undefined) | undefined
}

function setDataAttr(element: HTMLElement, name: string, value: boolean) {
  if (dataAttr(value) === undefined) element.removeAttribute(name)
  else element.setAttribute(name, "")
}

export function Group(props: GroupProps) {
  const rest = omit(props, "children", "skip")
  const resolved = children(() => props.children)

  createRenderEffect(
    () => {
      const childArray = resolved.toArray().filter((child): child is HTMLElement => child instanceof HTMLElement)
      const validChildArray = childArray.filter((child) => !props.skip?.(child))
      return childArray.length === 1 || validChildArray.length === 1 ? [] : validChildArray
    },
    (items) => {
      items.forEach((child, index) => {
        child.setAttribute("data-group-item", "")
        setDataAttr(child, "data-first", index === 0)
        setDataAttr(child, "data-last", index === items.length - 1)
        setDataAttr(child, "data-between", index > 0 && index < items.length - 1)
        child.style.setProperty("--group-count", String(items.length))
        child.style.setProperty("--group-index", String(index))
      })
    },
  )

  return <StyledGroup {...rest}>{resolved()}</StyledGroup>
}
