import type { ComponentProps } from "svelte"
import { RatingGroup } from "./rating-group-parts"

export const RatingGroupHiddenInput = RatingGroup.HiddenInput
export type RatingGroupHiddenInputProps = ComponentProps<typeof RatingGroup.HiddenInput>

export const RatingGroupContext = RatingGroup.Context
export type RatingGroupContextProps = ComponentProps<typeof RatingGroup.Context>

export const RatingGroupItemContext = RatingGroup.ItemContext
export type RatingGroupItemContextProps = ComponentProps<typeof RatingGroup.ItemContext>

export const useRatingGroup = RatingGroup.useMachine
export const useRatingGroupContext = RatingGroup.useContext
export const useRatingGroupItemContext = RatingGroup.useItemContext
export type UseRatingGroupProps = Exclude<Parameters<typeof useRatingGroup>[0], () => unknown>
export type UseRatingGroupReturn = ReturnType<typeof useRatingGroup>
