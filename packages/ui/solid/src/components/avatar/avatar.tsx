import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/avatar"
import { type AvatarVariantProps, avatar } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"
import { type Component, omit, Show, children } from "solid-js"

import { Group, type GroupProps } from "../group"
import { Icon, type IconProps } from "../icon/icon"
import { pick } from "../../pick"

const Avatar = createParts(machine, { root: "span", image: "img", fallback: "span" }, [locale, environment])

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(avatar)

type WithRing<T> = Omit<T, "ring"> & Pick<AvatarVariantProps, "ring">

const StyledAvatarRoot = withProvider(Avatar.Root, "root")
export type AvatarRootProps = WithRing<ComponentProps<typeof StyledAvatarRoot>>
export const AvatarRoot = StyledAvatarRoot as Component<AvatarRootProps>

const StyledAvatarRootProvider = withProvider(Avatar.RootProvider, "root")
export type AvatarRootProviderProps = WithRing<ComponentProps<typeof StyledAvatarRootProvider>>
export const AvatarRootProvider = StyledAvatarRootProvider as Component<AvatarRootProviderProps>

export const AvatarPropsProvider = PropsProvider

export const AvatarImage = withContext(Avatar.Image, "image", {
  defaultProps: { draggable: "false", referrerpolicy: "no-referrer" },
})
export type AvatarImageProps = ComponentProps<typeof AvatarImage>

export type AvatarIconProps = Omit<IconProps, "name"> & {
  /**
   * The icon to show.
   * @default "account"
   */
  name?: IconProps["name"] | undefined
}

export function AvatarIcon(props: AvatarIconProps) {
  const rest = omit(props, "name")
  return <Icon name={props.name ?? "account"} {...rest} />
}

export function getInitials(name: string) {
  const names = name.trim().split(/\s+/)
  const first = names[0] ?? ""
  const last = names.length > 1 ? (names[names.length - 1] ?? "") : ""
  return first && last ? `${first.charAt(0)}${last.charAt(0)}` : first.charAt(0)
}

const StyledAvatarFallback = withContext(Avatar.Fallback, "fallback")

export interface AvatarFallbackProps extends ComponentProps<typeof StyledAvatarFallback> {
  /**
   * The name to take the initials from. Without it, the fallback shows a user icon.
   */
  name?: string | undefined
}

export function AvatarFallback(props: AvatarFallbackProps) {
  const rest = omit(props, "name", "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content() || rest.asChild}
      fallback={
        <StyledAvatarFallback {...rest}>
          <Show when={props.name} fallback={<AvatarIcon />}>
            {getInitials(props.name ?? "")}
          </Show>
        </StyledAvatarFallback>
      }
    >
      <StyledAvatarFallback {...rest}>{content()}</StyledAvatarFallback>
    </Show>
  )
}

export const AvatarContext = Avatar.Context
export type AvatarContextProps = ComponentProps<typeof Avatar.Context>

export interface AvatarGroupProps extends Omit<GroupProps, "ring">, AvatarVariantProps {}

export function AvatarGroup(props: AvatarGroupProps) {
  const variantProps = pick(props, avatar.variantKeys)
  const groupProps = omit(props, ...avatar.variantKeys)
  return (
    <PropsProvider value={variantProps}>
      <Group gap="0" spaceX="-3" {...groupProps} />
    </PropsProvider>
  )
}

export const useAvatar = Avatar.useMachine
export const useAvatarContext = Avatar.useContext
export type UseAvatarReturn = ReturnType<typeof useAvatar>
