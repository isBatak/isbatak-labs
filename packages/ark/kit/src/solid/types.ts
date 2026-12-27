import type { ComponentProps, JSX } from "@solidjs/web"
import type { AnyRecord } from "../core/types"
import type { HTMLProps, PolymorphicProps, Tag } from "./factory"

export type PartElement = Tag | ((props: any) => JSX.Element)

type Assign<T, U> = Omit<T, keyof U> & U

type EmptyState = Record<never, never>

type FormTag = "input" | "select" | "textarea"

type PartHTMLProps<T extends Tag> = T extends FormTag
  ? HTMLProps<T>
  : Omit<HTMLProps<T>, "defaultChecked" | "defaultValue">

export type ElementProps<T extends PartElement, Own = EmptyState, State = EmptyState> = T extends Tag
  ? Assign<PartHTMLProps<T>, Own & PolymorphicProps<State, T>>
  : T extends (props: infer P extends AnyRecord) => JSX.Element
    ? Assign<ComponentProps<(props: P) => JSX.Element>, Own & PolymorphicProps<State>>
    : never
