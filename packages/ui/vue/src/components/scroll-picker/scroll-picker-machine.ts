import * as scrollPicker from "@zag-js/scroll-picker"

const { implementations } = scrollPicker.machine

type Effects = NonNullable<NonNullable<typeof implementations>["effects"]>
type TrackDrag = NonNullable<Effects["trackDrag"]>

/** Focusing the viewport on press replaces the press event before Zag reads its point, so a mouse drag has no start. */
const trackDrag: TrackDrag = (params) => {
  const { event } = params
  return implementations!.effects!.trackDrag!({
    ...params,
    event: event.point ? event : { ...event, ...event.previous() },
  })
}

export const scrollPickerMachine = {
  ...scrollPicker,
  machine: {
    ...scrollPicker.machine,
    implementations: { ...implementations, effects: { ...implementations!.effects, trackDrag } },
  } as typeof scrollPicker.machine,
}
