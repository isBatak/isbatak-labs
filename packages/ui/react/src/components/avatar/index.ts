export {
  AvatarRoot,
  AvatarRootProvider,
  AvatarPropsProvider,
  AvatarImage,
  AvatarFallback,
  AvatarIcon,
  AvatarGroup,
  AvatarContext,
  getInitials,
} from "./avatar"

export type {
  AvatarRootProps,
  AvatarRootProviderProps,
  AvatarImageProps,
  AvatarFallbackProps,
  AvatarIconProps,
  AvatarGroupProps,
  AvatarContextProps,
} from "./avatar"

export { useAvatar, useAvatarContext } from "./avatar"
export type { UseAvatarReturn } from "./avatar"
export type { StatusChangeDetails as AvatarStatusChangeDetails } from "@zag-js/avatar"

export * as Avatar from "./namespace"
