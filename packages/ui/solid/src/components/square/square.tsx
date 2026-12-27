import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type SquareProperties, square } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledSquare = styled(ark.div)

export interface SquareProps
  extends Omit<ComponentProps<typeof StyledSquare>, keyof SquareProperties>, SquareProperties {}

export function Square(props: SquareProps) {
  const patternProps = pick(props, square.propKeys)
  const rest = omit(props, ...square.propKeys)
  const styles = createMemo(() => square.raw(patternProps))
  return <StyledSquare {...(styles() as ComponentProps<typeof StyledSquare>)} {...rest} />
}
