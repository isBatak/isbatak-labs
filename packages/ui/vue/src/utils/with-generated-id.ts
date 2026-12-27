import type { PartComponent, PolymorphicSlots } from "@isbatak/ark-kit/vue"
import { type Component, defineComponent, h, useId } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

type WithOptionalId<T extends Component> = PartComponent<
  Omit<ComponentProps<T>, "id"> & { id?: string | undefined },
  PolymorphicSlots
>

/** A part that needs an `id`, with one generated when you leave it out. */
export function withGeneratedId<T extends Component>(part: T, name: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const id = useId()
      return () => h(part as Component, { ...attrs, id: attrs.id ?? id }, slots)
    },
  }) as unknown as WithOptionalId<T>
}
