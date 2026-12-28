import type { Component } from "svelte"
import type { AnyRecord } from "../core/types.js"
import { component, useElementView } from "./view.svelte.js"
import { omit } from "./props.js"
import type { Assign, HTMLProps, PolymorphicProps, RefAttribute, Tag } from "./types.js"

export type HTMLArkProps<T extends Tag> = Assign<HTMLProps<T>, PolymorphicProps<any> & RefAttribute>

interface ArkComponent {
  <T extends Tag>(
    internals: Parameters<Component>[0],
    props: HTMLArkProps<T> & {
      /** The tag to render. */
      as: T
      /** What the `render` snippet gets as its second argument. */
      state?: unknown
    },
  ): {}
  z_$$bindings?: "ref"
}

const taken = new Set(["as", "state", "children", "asChild", "render", "ref"])

/** `<Ark as="button">`: the element, with `asChild`, a `render` snippet and `bind:ref`. */
export const Ark = component((props: AnyRecord) =>
  useElementView(props, {
    tag: () => props.as,
    attrs: () => omit(props, taken),
    state: () => props.state,
  }),
) as unknown as ArkComponent
