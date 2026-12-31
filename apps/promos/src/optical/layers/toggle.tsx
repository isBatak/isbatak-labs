import { Span } from "@isbatak/react-ui/span"

import { Picker } from "../picker"
import { md, px } from "../theme"
import { useTiming } from "../timing"

export function Toggle() {
  const T = useTiming().measure

  return (
    <Picker
      label="Alignment"
      first={{
        value: "equal",
        label: "Equal",
        hint: (
          <Span color="fg.muted" fontWeight="normal">
            No pull
          </Span>
        ),
      }}
      second={{
        value: "optical",
        label: "Optical",
        hint: (
          <Span color="fg.muted" fontWeight="normal">
            {px(md.offset)} pull
          </Span>
        ),
      }}
      change={T.change}
    />
  )
}
