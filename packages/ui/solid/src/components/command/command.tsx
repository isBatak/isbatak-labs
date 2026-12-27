import { type HTMLArkProps, ark } from "@isbatak/ark-kit/solid"
import { dataAttr } from "@zag-js/dom-query"
import { mergeProps } from "@zag-js/solid"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createContext, createUniqueId, For, omit, Show, useContext, untrack } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { command } from "@isbatak/panda-ds/recipes"

import {
  DialogBackdrop,
  type DialogBackdropProps,
  DialogContent,
  type DialogContentProps,
  DialogContext,
  DialogDescription,
  DialogPositioner,
  DialogRoot,
  type DialogRootProps,
  DialogTitle,
  DialogTrigger,
  type DialogTriggerProps,
} from "../dialog/dialog"
import { Combobox, ComboboxEmptyBase, ComboboxItemGroupBase, useComboboxContext } from "../combobox/combobox-parts"
import { Icon } from "../icon"
import { pick } from "../../pick"
import { type CommandItem as CommandItemData, getHighlightChunks, handleCommandInputKeyDown } from "./command-store"
import {
  type CommandSource,
  type UseCommandProps,
  type UseCommandReturn,
  commandPropKeys,
  useCommand,
} from "./use-command"

const { withProvider, withContext } = createSlotRecipeContext(command)

const CommandContextValue = createContext<UseCommandReturn<any> | null>(null)

export function useCommandContext<T extends CommandItemData = CommandItemData>(): UseCommandReturn<T> {
  const context = useContext(CommandContextValue)
  if (!context) throw new Error("useCommandContext must be used within <Command.Root />")
  return context
}

interface CommandProviderContextValue {
  readonly value: CommandSource<any>
  labelId: string
}

const CommandProviderContext = createContext<CommandProviderContextValue | null>(null)
const CommandCloseContext = createContext<VoidFunction | null>(null)

export interface CommandProviderProps<T extends CommandItemData = CommandItemData> {
  /**
   * The value of `useCommandCollection`, shared with the dialog and every `Command.Root` inside.
   */
  value: CommandSource<T>
  children?: JSX.Element
}

export function CommandProvider<T extends CommandItemData>(props: CommandProviderProps<T>) {
  const labelId = createUniqueId()
  const context: CommandProviderContextValue = {
    get value() {
      return props.value
    },
    labelId,
  }
  return <CommandProviderContext value={context}>{props.children}</CommandProviderContext>
}

type RootProviderBaseProps = HTMLArkProps<"div"> & { value: UseCommandReturn<any> }

function CommandRootProviderBase(props: RootProviderBaseProps) {
  const value = untrack(() => props.value)
  const rest = omit(props, "value", "ref")
  const track = (event: KeyboardEvent | PointerEvent) => value.trackModifiers(event)
  const trackCapture = (node: HTMLDivElement) => {
    node.addEventListener("keydown", track, true)
    node.addEventListener("pointerdown", track, true)
  }

  return (
    <CommandContextValue value={value}>
      <Combobox.RootProvider
        {...rest}
        ref={[trackCapture, untrack(() => props.ref)]}
        value={value.combobox}
        data-loading={dataAttr(value.loading)}
        data-empty={dataAttr(value.combobox.api().collection.size === 0)}
      />
    </CommandContextValue>
  )
}

export const CommandRootProvider = withProvider(CommandRootProviderBase, "root")
export type CommandRootProviderProps = ComponentProps<typeof CommandRootProvider>

type RootBaseProps = Omit<HTMLArkProps<"div">, "onSelect"> & UseCommandProps<any>

function CommandRootBase(props: RootBaseProps) {
  const localProps = omit(props, ...commandPropKeys)
  const provider = useContext(CommandProviderContext)
  const close = useContext(CommandCloseContext)
  const value = useCommand<CommandItemData>(() => ({
    ...pick(props, commandPropKeys),
    onClose: props.onClose ?? close ?? undefined,
    command: props.command ?? provider?.value,
    ids: provider ? { label: provider.labelId, ...props.ids } : props.ids,
  }))
  return <CommandRootProviderBase value={value} {...localProps} />
}

const StyledCommandRoot = withProvider(CommandRootBase, "root")

export type CommandRootProps<T extends CommandItemData = CommandItemData> = Omit<
  ComponentProps<typeof StyledCommandRoot>,
  keyof UseCommandProps<T>
> &
  UseCommandProps<T>

export const CommandRoot = StyledCommandRoot as <T extends CommandItemData>(props: CommandRootProps<T>) => JSX.Element

export const CommandDialogTrigger = DialogTrigger
export type CommandDialogTriggerProps = DialogTriggerProps

export type CommandDialogProps = DialogRootProps

export function CommandDialog(props: CommandDialogProps) {
  const provider = useContext(CommandProviderContext)
  const rest = omit(props, "children", "ids", "dismissable", "onExitComplete")

  return (
    <DialogRoot
      placement="top"
      {...rest}
      ids={provider ? { title: provider.labelId, ...props.ids } : props.ids}
      dismissable={(details) => {
        const escape = details.reason === "escape-key"
        const { dismissable, modal } = props
        const allowed =
          typeof dismissable === "function" ? dismissable(details) : (dismissable ?? (modal !== false || escape))
        return allowed && !(escape && provider?.value.popPage())
      }}
      onExitComplete={() => {
        props.onExitComplete?.()
        provider?.value.reset()
      }}
    >
      <DialogContext>
        {(dialog) => <CommandCloseContext value={() => dialog().setOpen(false)}>{props.children}</CommandCloseContext>}
      </DialogContext>
    </DialogRoot>
  )
}

export interface CommandDialogContentProps extends Omit<DialogContentProps, "title"> {
  /**
   * The accessible title of the dialog. Visually hidden.
   * @default "Command palette"
   */
  title?: JSX.Element | undefined
  /**
   * The accessible description of the dialog. Visually hidden.
   * @default "Search for a command to run"
   */
  description?: JSX.Element | undefined
}

export function CommandDialogContent(props: CommandDialogContentProps) {
  const rest = omit(props, "title", "description", "children")
  return (
    <DialogPositioner>
      <DialogContent overflow="hidden" {...rest}>
        <DialogTitle srOnly>{props.title ?? "Command palette"}</DialogTitle>
        <DialogDescription srOnly>{props.description ?? "Search for a command to run"}</DialogDescription>
        {props.children}
      </DialogContent>
    </DialogPositioner>
  )
}

export const CommandDialogBackdrop = DialogBackdrop
export type CommandDialogBackdropProps = DialogBackdropProps

export const CommandLabel = withContext(Combobox.Label, "label")
export type CommandLabelProps = ComponentProps<typeof CommandLabel>

export const CommandControl = withContext(Combobox.Control, "control")
export type CommandControlProps = ComponentProps<typeof CommandControl>

function CommandIndicatorBase(props: HTMLArkProps<"div">) {
  const rest = omit(props, "children")
  const context = useCommandContext()
  return (
    <ark.div {...rest} data-loading={dataAttr(context.loading)}>
      {props.children ?? <Icon name="search" />}
    </ark.div>
  )
}

export const CommandIndicator = withContext(CommandIndicatorBase, "indicator")
export type CommandIndicatorProps = ComponentProps<typeof CommandIndicator>

type KeyboardHandler = JSX.EventHandlerUnion<HTMLInputElement, KeyboardEvent>

const callHandler = (
  handler: KeyboardHandler | undefined,
  event: Parameters<JSX.EventHandler<HTMLInputElement, KeyboardEvent>>[0],
) => {
  if (typeof handler === "function") handler(event)
  else handler?.[0](handler[1], event)
}

function CommandInputBase(props: ComponentProps<typeof Combobox.Input>) {
  const rest = omit(props, "onKeyDown")
  const context = useCommandContext()
  const provider = useContext(CommandProviderContext)
  return (
    <Combobox.Input
      data-autofocus=""
      aria-labelledby={provider?.labelId}
      {...rest}
      onKeyDown={(event) => {
        callHandler(props.onKeyDown as KeyboardHandler | undefined, event)
        const combobox = context.combobox.api()
        handleCommandInputKeyDown(event, {
          command: context.command,
          highlightedValue: combobox.highlightedValue,
          firstValue: combobox.collection.firstValue,
          selectItem: (item, modifiers) => context.selectItem(item, { modifiers }),
        })
      }}
    />
  )
}

export const CommandInput = withContext(CommandInputBase, "input")
export type CommandInputProps = ComponentProps<typeof CommandInput>

const StyledCommandClearTrigger = withContext(Combobox.ClearTrigger, "clearTrigger")
export type CommandClearTriggerProps = ComponentProps<typeof StyledCommandClearTrigger>

export function CommandClearTrigger(props: CommandClearTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledCommandClearTrigger aria-label="Clear search" {...rest}>
      {props.children ?? <Icon name="close" />}
    </StyledCommandClearTrigger>
  )
}

function CommandListBase(props: HTMLArkProps<"div">) {
  const { api } = useComboboxContext()!
  return <ark.div {...mergeProps(() => api().getContentProps(), props)} />
}

export const CommandList = withContext(CommandListBase, "list")
export type CommandListProps = ComponentProps<typeof CommandList>

export const CommandItemGroup = withContext(ComboboxItemGroupBase, "itemGroup")
export type CommandItemGroupProps = ComponentProps<typeof CommandItemGroup>

export const CommandItemGroupLabel = withContext(Combobox.ItemGroupLabel, "itemGroupLabel")
export type CommandItemGroupLabelProps = ComponentProps<typeof CommandItemGroupLabel>

export const CommandItem = withContext(Combobox.Item, "item", { defaultProps: { persistFocus: true } })
export type CommandItemProps = ComponentProps<typeof CommandItem>

interface CommandItemTextBaseProps extends ComponentProps<typeof Combobox.ItemText> {
  /**
   * Whether to bold the characters that match the search query. Applies when the children are a string.
   */
  highlight?: boolean | undefined
}

function CommandItemTextBase(props: CommandItemTextBaseProps) {
  const rest = omit(props, "highlight", "children")
  const { api: combobox } = useComboboxContext()!
  const context = useCommandContext()

  const content = () => {
    const text = props.children
    if (!props.highlight || typeof text !== "string") return text
    const query = context.command?.filterQuery ?? combobox().inputValue
    return (
      <For keyed={false} each={getHighlightChunks(text, query)}>
        {(chunk) => (
          <Show when={chunk().match} fallback={chunk().text}>
            <mark>{chunk().text}</mark>
          </Show>
        )}
      </For>
    )
  }

  return <Combobox.ItemText {...rest}>{content()}</Combobox.ItemText>
}

export const CommandItemText = withContext(CommandItemTextBase, "itemText")
export type CommandItemTextProps = ComponentProps<typeof CommandItemText>

export const CommandItemCommand = withContext("kbd", "itemCommand")
export type CommandItemCommandProps = ComponentProps<typeof CommandItemCommand>

function CommandLoadingBase(props: HTMLArkProps<"div">) {
  const context = useCommandContext()
  return (
    <Show when={context.loading}>
      <ark.div {...props} />
    </Show>
  )
}

export const CommandLoading = withContext(CommandLoadingBase, "loading")
export type CommandLoadingProps = ComponentProps<typeof CommandLoading>

function CommandEmptyBase(props: ComponentProps<typeof ComboboxEmptyBase>) {
  const context = useCommandContext()
  return (
    <Show when={!context.loading}>
      <ComboboxEmptyBase {...props} />
    </Show>
  )
}

export const CommandEmpty = withContext(CommandEmptyBase, "empty")
export type CommandEmptyProps = ComponentProps<typeof CommandEmpty>

export const CommandSeparator = withContext("div", "separator", { defaultProps: { role: "presentation" } })
export type CommandSeparatorProps = ComponentProps<typeof CommandSeparator>

export const CommandFooter = withContext("div", "footer")
export type CommandFooterProps = ComponentProps<typeof CommandFooter>

export const CommandContext = Combobox.Context
export type CommandContextProps = ComponentProps<typeof CommandContext>

export const CommandDialogContext = DialogContext
export type CommandDialogContextProps = ComponentProps<typeof DialogContext>

export const CommandItemContext = Combobox.ItemContext
export type CommandItemContextProps = ComponentProps<typeof CommandItemContext>
