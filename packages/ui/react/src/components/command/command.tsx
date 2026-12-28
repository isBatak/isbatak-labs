"use client"

import { type HTMLArkProps, ark } from "@isbatak/ark-kit/react/factory"
import { dataAttr } from "@zag-js/dom-query"
import { mergeProps } from "@zag-js/react"
import {
  type ComponentProps,
  type HTMLAttributes,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  createContext,
  forwardRef,
  useContext,
  useId,
  useMemo,
} from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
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
import { Icon } from "../icon/icon"
import { getCommandMatchRanges } from "./command-score"
import type { CommandItem as CommandItemData } from "./command-types"
import {
  type CommandSource,
  type UseCommandProps,
  type UseCommandReturn,
  splitCommandProps,
  useCommand,
} from "./use-command"

const { withProvider, withContext } = createSlotRecipeContext(command)

const CommandStateContext = createContext<UseCommandReturn<any> | undefined>(undefined)

export function useCommandContext() {
  const context = useContext(CommandStateContext)
  if (!context) throw new Error("Command parts must be inside Command.Root")
  return context
}

interface CommandProviderContextValue {
  value: CommandSource<any>
  labelId: string
}

const CommandProviderContext = createContext<CommandProviderContextValue | undefined>(undefined)
const useCommandProviderContext = () => useContext(CommandProviderContext)

const CommandCloseContext = createContext<VoidFunction | undefined>(undefined)

export interface CommandProviderProps<T extends CommandItemData = CommandItemData> {
  /**
   * The value of `useCommandCollection`, shared with the dialog and every `Command.Root` inside.
   */
  value: CommandSource<T>
  children?: ReactNode
}

export function CommandProvider<T extends CommandItemData>({ value, children }: CommandProviderProps<T>) {
  const labelId = useId()
  const context = useMemo(() => ({ value, labelId }), [value, labelId])
  return <CommandProviderContext.Provider value={context}>{children}</CommandProviderContext.Provider>
}

interface RootProviderBaseProps extends HTMLAttributes<HTMLDivElement> {
  value: UseCommandReturn<any>
}

const CommandRootProviderBase = forwardRef<HTMLDivElement, RootProviderBaseProps>(
  function CommandRootProviderBase(props, ref) {
    const { value, onKeyDownCapture, onPointerDownCapture, ...rest } = props
    return (
      <CommandStateContext.Provider value={value}>
        <Combobox.RootProvider
          ref={ref}
          value={value.combobox}
          {...rest}
          onKeyDownCapture={(event: KeyboardEvent<HTMLDivElement>) => {
            onKeyDownCapture?.(event)
            value.trackModifiers(event)
          }}
          onPointerDownCapture={(event: PointerEvent<HTMLDivElement>) => {
            onPointerDownCapture?.(event)
            value.trackModifiers(event)
          }}
          data-loading={dataAttr(value.loading)}
          data-empty={dataAttr(value.combobox.api.collection.size === 0)}
        />
      </CommandStateContext.Provider>
    )
  },
)

export const CommandRootProvider = withProvider(CommandRootProviderBase, "root")
export type CommandRootProviderProps = ComponentProps<typeof CommandRootProvider>

type RootBaseProps = Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> & UseCommandProps<any>

const CommandRootBase = forwardRef<HTMLDivElement, RootBaseProps>(function CommandRootBase(props, ref) {
  const [commandProps, localProps] = splitCommandProps(props)
  const provider = useCommandProviderContext()
  const onClose = useContext(CommandCloseContext)
  const value = useCommand({
    onClose,
    ...commandProps,
    command: commandProps.command ?? provider?.value,
    ids: provider ? { label: provider.labelId, ...commandProps.ids } : commandProps.ids,
  })
  return <CommandRootProviderBase ref={ref} value={value} {...localProps} />
})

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

export function CommandDialog({ children, dismissable, onExitComplete, ...props }: CommandDialogProps) {
  const provider = useCommandProviderContext()
  const source = provider?.value

  return (
    <DialogRoot
      placement="top"
      {...props}
      ids={provider ? { title: provider.labelId, ...props.ids } : props.ids}
      dismissable={(details) => {
        const escape = details.reason === "escape-key"
        const allowed =
          typeof dismissable === "function" ? dismissable(details) : (dismissable ?? (props.modal !== false || escape))
        return allowed && !(escape && source?.popPage())
      }}
      onExitComplete={() => {
        onExitComplete?.()
        source?.reset()
      }}
    >
      <DialogContext>
        {(dialog) => (
          <CommandCloseContext.Provider value={() => dialog.setOpen(false)}>{children}</CommandCloseContext.Provider>
        )}
      </DialogContext>
    </DialogRoot>
  )
}

export interface CommandDialogContentProps extends Omit<DialogContentProps, "title"> {
  /**
   * The accessible title of the dialog. Visually hidden.
   * @default "Command palette"
   */
  title?: ReactNode
  /**
   * The accessible description of the dialog. Visually hidden.
   * @default "Search for a command to run"
   */
  description?: ReactNode
}

export function CommandDialogContent({
  title = "Command palette",
  description = "Search for a command to run",
  children,
  ...props
}: CommandDialogContentProps) {
  return (
    <DialogPositioner>
      <DialogContent overflow="hidden" {...props}>
        <DialogTitle srOnly>{title}</DialogTitle>
        <DialogDescription srOnly>{description}</DialogDescription>
        {children}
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

const CommandIndicatorBase = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CommandIndicatorBase(
  { children, ...props },
  ref,
) {
  const { loading } = useCommandContext()
  return (
    <div ref={ref} {...props} data-loading={dataAttr(loading)}>
      {children ?? <Icon name="search" />}
    </div>
  )
})

export const CommandIndicator = withContext(CommandIndicatorBase, "indicator")
export type CommandIndicatorProps = ComponentProps<typeof CommandIndicator>

const isComposing = (event: KeyboardEvent<HTMLInputElement>) =>
  event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229

const CommandInputBase = forwardRef<HTMLInputElement, ComponentProps<typeof Combobox.Input>>(
  function CommandInputBase(props, ref) {
    const {
      command,
      combobox: { api: combobox },
      selectItem,
    } = useCommandContext()
    const provider = useCommandProviderContext()
    return (
      <Combobox.Input
        ref={ref}
        data-autofocus=""
        aria-labelledby={provider?.labelId}
        {...props}
        onKeyDown={(event) => {
          props.onKeyDown?.(event)
          if (isComposing(event)) return
          command?.onInputKeyDown(event)
          if (event.defaultPrevented || event.key !== "Enter") return
          if (!command || command.filterQuery === command.query) return

          const highlighted = combobox.highlightedValue
          if (highlighted && highlighted !== combobox.collection.firstValue) return

          const item = command.getFirstMatch(command.query)
          if (!item) return
          event.preventDefault()
          const { metaKey, ctrlKey, shiftKey, altKey } = event
          selectItem(item, { modifiers: { metaKey, ctrlKey, shiftKey, altKey } })
        }}
      />
    )
  },
)

export const CommandInput = withContext(CommandInputBase, "input")
export type CommandInputProps = ComponentProps<typeof CommandInput>

const StyledCommandClearTrigger = withContext(Combobox.ClearTrigger, "clearTrigger")
export type CommandClearTriggerProps = ComponentProps<typeof StyledCommandClearTrigger>

export function CommandClearTrigger({ children, ...props }: CommandClearTriggerProps) {
  return (
    <StyledCommandClearTrigger aria-label="Clear search" {...props}>
      {children ?? <Icon name="close" />}
    </StyledCommandClearTrigger>
  )
}

const CommandListBase = forwardRef<HTMLDivElement, HTMLArkProps<"div">>(function CommandListBase(props, ref) {
  const { api: combobox } = useComboboxContext()!
  return <ark.div ref={ref} {...mergeProps(combobox.getContentProps(), props)} />
})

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

const CommandItemTextBase = forwardRef<HTMLDivElement, CommandItemTextBaseProps>(function CommandItemTextBase(
  { highlight, children, ...props },
  ref,
) {
  const { api: combobox } = useComboboxContext()!
  const { command } = useCommandContext()
  const query = command?.filterQuery ?? combobox.inputValue
  const text = highlight && typeof children === "string" ? children : null

  const content = useMemo(() => {
    if (text === null) return children
    const ranges = getCommandMatchRanges(text, query)
    if (!ranges.length) return text
    const parts: ReactNode[] = []
    let cursor = 0
    for (const [start, end] of ranges) {
      if (start > cursor) parts.push(text.slice(cursor, start))
      parts.push(<mark key={start}>{text.slice(start, end)}</mark>)
      cursor = end
    }
    if (cursor < text.length) parts.push(text.slice(cursor))
    return parts
  }, [text, children, query])

  return (
    <Combobox.ItemText ref={ref} {...props}>
      {content}
    </Combobox.ItemText>
  )
})

export const CommandItemText = withContext(CommandItemTextBase, "itemText")
export type CommandItemTextProps = ComponentProps<typeof CommandItemText>

export const CommandItemCommand = withContext("kbd", "itemCommand")
export type CommandItemCommandProps = ComponentProps<typeof CommandItemCommand>

const CommandLoadingBase = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CommandLoadingBase(props, ref) {
    const { loading } = useCommandContext()
    if (!loading) return null
    return <div ref={ref} {...props} />
  },
)

export const CommandLoading = withContext(CommandLoadingBase, "loading")
export type CommandLoadingProps = ComponentProps<typeof CommandLoading>

const CommandEmptyBase = forwardRef<HTMLDivElement, ComponentProps<typeof Combobox.Empty>>(
  function CommandEmptyBase(props, ref) {
    const { loading } = useCommandContext()
    if (loading) return null
    return <ComboboxEmptyBase ref={ref} {...props} />
  },
)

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
