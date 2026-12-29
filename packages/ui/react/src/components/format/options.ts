/** The options of an `Intl` formatter as props: `style` is `formatStyle`, `currency` is `formatCurrency`. */
export type FormatOptionProps<Options> = {
  [Key in keyof Options as `format${Capitalize<Key & string>}`]: Options[Key]
}

export function toFormatOptions<Options>(props: FormatOptionProps<Options>) {
  return Object.fromEntries(
    Object.entries(props)
      .filter(([key]) => /^format[A-Z]/.test(key))
      .map(([key, value]) => [key.charAt(6).toLowerCase() + key.slice(7), value]),
  ) as Options
}
