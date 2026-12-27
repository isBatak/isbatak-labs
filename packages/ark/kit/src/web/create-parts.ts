import { mergeProps, spreadProps } from "@zag-js/vanilla"
import { type ApiOf, nameOf, type Primitive } from "../core/define-primitive"
import { capitalize, pascal } from "../core/names"
import type { AnyRecord } from "../core/types"
import { dev, warnReplacedGetters, warnSharedTraitProps } from "../core/warnings"
import { attributeName, type Attributes, ElementProps } from "./attributes"
import type { AnyTrait, PartPatch, TraitInstance, TraitProps } from "./define-trait"
import { normalizeProps } from "./normalize-props"
import { type Running, startPrimitive } from "./start-primitive"
import type { ElementsConfig, PartConfig, Parts, RootConfig } from "./types"

const Element = (globalThis.HTMLElement ?? class {}) as typeof HTMLElement

const merge = mergeProps as (...sources: AnyRecord[]) => AnyRecord

const isCallback = (key: string) => /^on[A-Z]/.test(key)

let count = 0

/** The nearest element around a node that matches, out of shadow roots too. */
function closest(node: Node, matches: (element: HTMLElement) => boolean): HTMLElement | undefined {
  for (let current: Node | null = node.parentNode; current;) {
    if (current.nodeType === 1 && matches(current as HTMLElement)) return current as HTMLElement
    current = current.parentNode ?? (current as ShadowRoot).host ?? null
  }
  return undefined
}

const closestTag = (node: Node, tag: string) =>
  closest(node, ({ localName }) => localName === tag) as HostElement | undefined

const inherited = (element: HTMLElement, attribute: string) =>
  closest(element, (around) => Boolean(around.getAttribute(attribute)))?.getAttribute(attribute) ?? undefined

const host = Symbol("ark-kit")

/** The elements keep everything but their props and the api out of sight, so a prop never meets one of our own names. */
interface HostElement extends HTMLElement {
  [host]: PartHost
}

/** What every element of one part shares. */
interface Definition {
  part: string
  tag: string
  child: string | undefined
  keys: readonly string[]
  attributes: Attributes
}

/** What the elements of one `createParts` call share. */
interface Family {
  rootTag: string
  run: (props: () => AnyRecord, onChange: () => void) => Running
  setup: (root: RootHost) => TraitInstance[]
  render: (part: PartHost, api: AnyRecord, traits: TraitInstance[], scope: string) => void
}

/** The logic behind an element of the parts. */
class PartHost {
  readonly element: HTMLElement
  readonly definition: Definition
  readonly props: ElementProps
  protected readonly family: Family
  #root: RootHost | undefined
  #children: MutationObserver | undefined
  #bound: { element: HTMLElement; written: Map<string, string | null>; release: () => void } | undefined

  constructor(element: HTMLElement, definition: Definition, family: Family) {
    this.element = element
    this.definition = definition
    this.family = family
    this.props = new ElementProps(element, definition.attributes)
  }

  connect() {
    this.upgrade()
    const around = closestTag(this.element, this.family.rootTag)
    const found = around?.[host]
    const root = found instanceof RootHost ? found : undefined
    if (!root && dev) {
      console.warn(`[ark-kit] <${this.definition.tag}> must be inside <${this.family.rootTag}>.`)
    }
    if (root !== this.#root) this.#root?.removePart(this)
    this.#root = root
    root?.addPart(this)
  }

  disconnect() {
    queueMicrotask(() => {
      if (this.element.isConnected) return
      this.#root?.removePart(this)
      this.#root = undefined
    })
  }

  /** Something the part renders from has changed. */
  changed() {
    this.#root?.schedule()
  }

  attributeChanged(name: string) {
    this.props.attributeChanged(name)
    this.changed()
  }

  /** Takes over the properties set before the element was defined, and watches for the native element inside. */
  protected upgrade() {
    const element = this.element as AnyRecord
    for (const key of this.definition.keys) {
      if (!Object.hasOwn(element, key)) continue
      const value = element[key]
      delete element[key]
      element[key] = value
    }
    if (!this.definition.child || this.#children) return
    if (!this.element.style.display) this.element.style.display = "contents"
    this.#children = new MutationObserver(() => {
      if (this.target !== this.#bound?.element) this.changed()
    })
    this.#children.observe(this.element, { childList: true, subtree: true })
  }

  /** The element the part binds: itself, or the native one inside. */
  get target(): HTMLElement | null {
    const { child } = this.definition
    return child ? this.element.querySelector<HTMLElement>(child) : this.element
  }

  spread(target: HTMLElement, props: AnyRecord, scope: string) {
    if (this.#bound?.element !== target) {
      this.#bound?.release()
      const written = new Map<string, string | null>()
      this.#bound = {
        element: target,
        written,
        release() {
          spreadProps(target, {}, scope)()
          for (const [name, value] of written) if (value !== null) target.setAttribute(name, value)
        },
      }
    }
    const { written } = this.#bound!
    for (const name of Object.keys(props)) {
      if (!name.startsWith("on") && !written.has(name)) written.set(name, target.getAttribute(name))
    }
    spreadProps(target, props, scope)
  }

  /** The attribute as the author wrote it, from before the part wrote its own. */
  protected authored(name: string) {
    const written = this.#bound?.element === this.element ? this.#bound.written : undefined
    return (written?.has(name) ? written.get(name) : this.element.getAttribute(name)) || undefined
  }

  /** Takes the part's attributes and listeners off its element, and returns it. */
  release() {
    const element = this.#bound?.element
    this.#bound?.release()
    this.#bound = undefined
    return element
  }
}

class RootHost extends PartHost {
  readonly #parts = new Set<PartHost>()
  readonly #listeners = new Set<(api: AnyRecord) => void>()
  readonly #scope = `ark-${++count}`
  #running: Running | undefined
  #traits: TraitInstance[] = []
  #api: AnyRecord | undefined
  #scheduled = false
  #started = false

  get api() {
    return this.#running && (this.#api ??= this.#running.api)
  }

  get service() {
    return this.#running?.service
  }

  subscribe(listener: (api: AnyRecord) => void) {
    this.#listeners.add(listener)
    return () => void this.#listeners.delete(listener)
  }

  override connect() {
    this.upgrade()
    if (!this.#running) {
      this.#traits = this.family.setup(this)
      this.#running = this.family.run(
        () => this.#input(),
        () => this.schedule(),
      )
    }
    this.schedule()
  }

  override disconnect() {
    queueMicrotask(() => {
      if (this.element.isConnected || !this.#running) return
      this.#running.stop()
      for (const trait of this.#traits) trait.stop?.()
      for (const part of this.#parts) part.release()
      this.release()
      this.#running = undefined
      this.#api = undefined
      this.#traits = []
      this.#started = false
    })
  }

  override changed() {
    if (this.#started) this.#running?.refresh()
    this.schedule()
  }

  #input(): AnyRecord {
    const { element, props } = this
    const input: AnyRecord = {
      id: this.authored("id") ?? this.#scope,
      dir: this.authored("dir") ?? inherited(element, "dir"),
      locale: this.authored("lang") ?? inherited(element, "lang"),
      getRootNode: () => element.getRootNode(),
    }
    for (const trait of this.#traits) Object.assign(input, trait.input?.())
    Object.assign(input, props.pick(this.definition.keys))
    for (const key of this.definition.keys) {
      if (!isCallback(key)) continue
      input[key] = (detail: unknown) => {
        ;(props.get(key) as ((detail: unknown) => void) | undefined)?.(detail)
        element.dispatchEvent(new CustomEvent(key.slice(2).toLowerCase(), { detail }))
      }
    }
    return input
  }

  /** Renders the parts once, however much has changed, before the browser paints. */
  schedule() {
    this.#api = undefined
    if (this.#scheduled) return
    this.#scheduled = true
    queueMicrotask(() => {
      this.#scheduled = false
      if (this.#running && this.element.isConnected) this.#render()
    })
  }

  #render() {
    for (const trait of this.#traits) trait.update?.()
    const api = this.api!
    this.family.render(this, api, this.#traits, this.#scope)
    for (const part of this.#parts) this.family.render(part, api, this.#traits, this.#scope)
    if (!this.#started) {
      this.#started = true
      this.#running!.start()
      this.schedule()
    }
    for (const listener of this.#listeners) listener(api)
  }

  addPart(part: PartHost) {
    this.#parts.add(part)
    this.schedule()
  }

  removePart(part: PartHost) {
    this.#parts.delete(part)
    const element = part.release()
    if (element) for (const trait of this.#traits) trait.release?.(element)
  }
}

/** The custom element of one part. */
function elementOf(name: string, definition: Definition, family: Family): typeof HTMLElement {
  const isRoot = definition.part === "root"
  class ArkElement extends Element implements HostElement {
    static observedAttributes = Object.keys(definition.attributes).map(attributeName)

    readonly [host] = isRoot ? new RootHost(this, definition, family) : new PartHost(this, definition, family)

    connectedCallback() {
      this[host].connect()
    }

    disconnectedCallback() {
      this[host].disconnect()
    }

    attributeChangedCallback(attribute: string) {
      this[host].attributeChanged(attribute)
    }
  }
  Object.defineProperty(ArkElement, "name", { value: name })
  const { prototype } = ArkElement

  function addGetter(key: string, get: (part: PartHost) => unknown, set?: (part: PartHost, value: unknown) => void) {
    Object.defineProperty(prototype, key, {
      configurable: true,
      enumerable: true,
      get(this: HostElement) {
        return get(this[host])
      },
      set:
        set &&
        function (this: HostElement, value: unknown) {
          set(this[host], value)
        },
    })
  }

  if (isRoot) {
    addGetter("api", (root) => (root as RootHost).api)
    addGetter("service", (root) => (root as RootHost).service)
    addGetter("subscribe", (root) => (listener: (api: AnyRecord) => void) => (root as RootHost).subscribe(listener))
  }
  for (const key of definition.keys) {
    if (key in prototype) continue
    addGetter(
      key,
      (part) => part.props.get(key),
      (part, value) => {
        part.props.set(key, value)
        part.changed()
      },
    )
  }
  return ArkElement
}

/**
 * Every part of a primitive as a custom element in the light DOM. `source` is a Zag machine module, such as
 * `@zag-js/tabs`, or a primitive from `definePrimitive`. Each entry in `elements` names a part's tag. The `root`
 * element starts the machine, and the parts inside find it through the DOM.
 *
 * Every prop is a property of its element, and an attribute too when `attributes` gives its type. A callback such as
 * `onValueChange` is a property and a `valuechange` event whose `detail` is Zag's details. The direction, the locale
 * and the shadow root come from the DOM: the nearest `dir`, the nearest `lang` and the element's root node.
 *
 * `define` registers the elements.
 *
 * @example
 * const Tabs = createParts(tabs, {
 *   root: { tag: "ui-tabs", attributes: { defaultValue: String } },
 *   list: "ui-tabs-list",
 *   trigger: { tag: "ui-tabs-trigger", child: "button", attributes: { value: String } },
 *   content: { tag: "ui-tabs-content", attributes: { value: String } },
 * })
 * Tabs.define()
 */
export function createParts<
  M extends Primitive,
  const D extends ElementsConfig<M, D, TraitProps<T>> & { root: unknown },
  const T extends readonly AnyTrait[] = [],
>(
  source: M,
  elements: D & ElementsConfig<M, D, TraitProps<T>>,
  traits: T = [] as unknown as T,
): Parts<M, D, TraitProps<T>> {
  const name = pascal(nameOf(source))
  const traitKeys: string[] = traits.flatMap((trait) => trait.props ?? [])
  const ownKeys = (source.props ?? []) as string[]
  warnSharedTraitProps(name, traits)

  type AnyConfig = RootConfig<AnyRecord> & PartConfig<ApiOf<M>, AnyRecord>
  const configs = Object.fromEntries(
    Object.entries(elements as Record<string, string | AnyConfig>).map(([part, config]) => [
      part,
      typeof config === "string" ? { tag: config } : config,
    ]),
  ) as Record<string, AnyConfig>

  function ownProps(part: string, { element, props, definition }: PartHost, api: AnyRecord): AnyRecord {
    const { from, fallback, resolve } = configs[part]!
    let given = props.pick(definition.keys)
    if (from) {
      const around = closestTag(element, configs[from]!.tag)
      if (around) given = { ...ownProps(from, around[host], api), ...given }
      else if (fallback) given = { ...fallback, ...given }
      else if (dev) console.warn(`[ark-kit] <${definition.tag}> must be inside <${configs[from]!.tag}>.`)
    }
    return resolve ? resolve(given, api as ApiOf<M>) : given
  }

  const family: Family = {
    rootTag: configs.root!.tag,
    run: (props, onChange) =>
      startPrimitive(
        source,
        () => {
          const all = props()
          const reaches = (key: string) =>
            source.props ? key === "id" || key === "getRootNode" || ownKeys.includes(key) : !traitKeys.includes(key)
          return Object.fromEntries(Object.entries(all).filter(([key]) => reaches(key)))
        },
        onChange,
      ),
    setup: (root) =>
      traits.map((trait) =>
        trait.setup({
          element: root.element,
          get api() {
            return root.api
          },
          get service() {
            return root.service
          },
          get props() {
            return root.props.pick(trait.props ?? [])
          },
          update: () => root.schedule(),
        }),
      ),
    render(host, api, instances, scope) {
      const { target, definition } = host
      if (!target) return
      const { part } = definition
      const props = part === "root" ? host.props.pick(ownKeys) : ownProps(part, host, api)
      const patches = instances.flatMap<PartPatch>((trait) => trait.part?.(part, { element: target, props }) ?? [])
      warnReplacedGetters(`${name}.${capitalize(part)}`, patches)
      let getProps = api[`get${capitalize(part)}Props`] as ((props: AnyRecord) => AnyRecord) | undefined
      for (const patch of patches) getProps = patch.getProps ?? getProps
      const added = patches.map((patch) => (patch.props ? (normalizeProps.element(patch.props) as AnyRecord) : {}))
      host.spread(target, merge(getProps?.(props) ?? {}, ...added), `${scope}:${part}`)
    },
  }

  const classes = Object.entries(configs).map(([part, { tag, child, props, attributes }]) => {
    const isRoot = part === "root"
    const listed = (source as AnyRecord)[`${part}Props`]
    const own = isRoot ? [...ownKeys, ...traitKeys] : ((props ?? (Array.isArray(listed) ? listed : [])) as string[])
    const typed: Attributes = Object.assign({}, ...(isRoot ? traits.map((trait) => trait.attributes) : []), attributes)
    const definition = { part, tag, child, keys: [...new Set([...own, ...Object.keys(typed)])], attributes: typed }
    return { key: capitalize(part), tag, element: elementOf(name + capitalize(part), definition, family), isRoot }
  })

  return {
    ...Object.fromEntries(classes.map(({ key, element }) => [key, element])),
    define() {
      if (typeof customElements === "undefined") return
      for (const { key, tag, element } of [...classes].sort((a, b) => Number(b.isRoot) - Number(a.isRoot))) {
        const defined = customElements.get(tag)
        if (!defined) customElements.define(tag, element)
        else if (defined !== element && dev) {
          console.warn(`[ark-kit] <${tag}> is already defined, so ${name}.${key} is skipped.`)
        }
      }
    },
  } as Parts<M, D, TraitProps<T>>
}
