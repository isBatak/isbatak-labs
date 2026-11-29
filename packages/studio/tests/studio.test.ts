import { generateCss } from "../src/lib/css"
import { emptyDoc, listRules, setRule, setSemanticToken, setToken } from "../src/lib/doc"
import { toPresetObject } from "../src/lib/export"
import { parseShadow, serializeShadow } from "../src/lib/shadow"
import { recipeStates, stateProps } from "../src/lib/states"
import {
  type RecipeMeta,
  cssVarName,
  longhand,
  partFromClassList,
  recipes,
  resolveStyleValue,
} from "../src/lib/theme-meta"
import { formatAxisValue, resolveAxes } from "../src/component-matrix/axes"
import { defineComponentMatrix } from "../src/component-matrix/define-component-matrix"

describe("theme-meta", () => {
  test("css variable names follow Panda's escaping", () => {
    expect(cssVarName("colors", ["colorPalette", "focusRing"])).toBe("--colors-color-palette-focus-ring")
    expect(cssVarName("spacing", ["2.5"])).toBe("--spacing-2\\.5")
    expect(cssVarName("colors", ["bg", "DEFAULT"])).toBe("--colors-bg")
  })

  test("resolves token names, opacity modifiers and raw values", () => {
    expect(resolveStyleValue("colors", "blue.500")).toBe("var(--colors-blue-500)")
    expect(resolveStyleValue("colors", "colorPalette.solid/90")).toBe(
      "color-mix(in oklab, var(--colors-color-palette-solid) 90%, transparent)",
    )
    expect(resolveStyleValue("spacing", "2.5")).toBe("var(--spacing-2\\.5)")
    expect(resolveStyleValue("spacing", "13px")).toBe("13px")
  })

  test("maps shorthands and class names back to recipe parts", () => {
    expect(longhand("px")).toBe("paddingInline")
    expect(longhand("bg")).toBe("background")
    expect(partFromClassList(["accordion__itemTrigger", "accordion__itemTrigger--size_md"])).toEqual({
      recipe: "accordion",
      slot: "itemTrigger",
    })
    expect(partFromClassList(["button", "button--variant_solid"])).toEqual({ recipe: "button", slot: undefined })
    expect(partFromClassList(["switch__thumb"])).toEqual({ recipe: "swittch", slot: "thumb" })
  })
})

describe("doc", () => {
  const target = { recipe: "button", scope: "variant:outline", state: "hover" }

  test("empty values remove edits", () => {
    const doc = setRule(setRule(emptyDoc(), target, "background", "blue.100"), target, "background", "")
    expect(listRules(doc)).toEqual([])
    expect(setToken(setToken(emptyDoc(), "colors.gray.500", "#777"), "colors.gray.500", undefined).tokens).toEqual({})
  })
})

describe("generateCss", () => {
  test("puts edits into Panda's cascade layers", () => {
    let doc = setToken(emptyDoc(), "colors.gray.500", "#777777")
    doc = setSemanticToken(doc, "colors.bg", "_dark", "{colors.gray.900/50}")
    doc = setRule(doc, { recipe: "button", scope: "variant:outline", state: "hover" }, "background", "blue.100")
    doc = setRule(doc, { recipe: "accordion", slot: "itemTrigger", scope: "base", state: "" }, "paddingInline", "2.5")

    expect(generateCss(doc)).toMatchInlineSnapshot(`
      "@layer tokens {
        :where(:root, :host) {
          --colors-gray-500: #777777;
        }
        .dark {
          --colors-bg: color-mix(in oklab, var(--colors-gray-900) 50%, transparent);
        }
      }
      @layer recipes.variants {
        @media (hover: hover) {
          .button--variant_outline:is(:hover, [data-hover]):not(:disabled, [data-disabled]) {
            background: var(--colors-blue-100);
          }
        }
      }
      @layer recipes.slots.base {
        .accordion__itemTrigger {
          padding-inline: var(--spacing-2\\.5);
        }
      }
      "
    `)
  })
})

describe("toPresetObject", () => {
  test("keeps unedited conditions and nests DEFAULT tokens", () => {
    const doc = setSemanticToken(emptyDoc(), "colors.bg", "base", "#fafaf9")
    expect(toPresetObject(doc).semanticTokens.colors.bg.DEFAULT.value).toEqual({
      base: "#fafaf9",
      _dark: "{colors.gray.975}",
    })
  })

  test("reuses the key the recipe already uses so Panda's merge replaces it", () => {
    const doc = setRule(
      emptyDoc(),
      { recipe: "button", scope: "variant:outline", state: "hover" },
      "background",
      "blue.100",
    )
    expect(toPresetObject(doc).recipes.button.variants.variant.outline).toEqual({ _hover: { bg: "blue.100" } })
  })

  test("keeps dotted token names as one key", () => {
    const doc = setToken(emptyDoc(), "spacing.2.5", "0.7rem")
    expect(toPresetObject(doc).tokens.spacing).toEqual({ "2.5": { value: "0.7rem" } })
  })
})

describe("shadow", () => {
  const raised =
    "0 0 0 1px {colors.black/70}, 0 10px 18px -6px {colors.black/70}, 0 2px 4px {colors.black/50}, inset 0 1px 0 {colors.white/7}, inset 0 -2px 4px {colors.black/30}"

  test("serializes an untouched value back unchanged", () => {
    expect(serializeShadow(parseShadow(raised))).toBe(raised)
  })

  test("changes only the edited layer", () => {
    const layers = parseShadow(raised)
    layers[1] = { ...layers[1]!, y: 24 }
    expect(serializeShadow(layers)).toBe(raised.replace("0 10px 18px -6px", "0 24px 18px -6px"))
  })

  test("reads inset, opacity and raw colors", () => {
    const [inner, raw] = parseShadow("inset 0 2px 6px {colors.black/55}, 0 1px 2px rgba(0, 0, 0, 0.2)")
    expect(inner).toMatchObject({ inset: true, y: 2, blur: 6, color: "black", opacity: 55 })
    expect(raw).toMatchObject({ inset: false, color: "rgba(0, 0, 0, 0.2)", opacity: 100 })
  })

  test("drops hidden layers and writes none when nothing is left", () => {
    const layers = parseShadow(raised).map((layer, index) => ({ ...layer, visible: index === 0 }))
    expect(serializeShadow(layers)).toBe("0 0 0 1px {colors.black/70}")
    expect(serializeShadow(layers.map((layer) => ({ ...layer, visible: false })))).toBe("none")
    expect(parseShadow("none")).toEqual([])
  })
})

describe("states", () => {
  test("maps conditions to the data or aria attributes their selectors match", () => {
    expect(stateProps("")).toEqual({})
    expect(stateProps("hover")).toEqual({ "data-hover": "" })
    expect(stateProps("focusVisible")).toEqual({ "data-focus-visible": "" })
    expect(stateProps("disabled")).toEqual({ "data-disabled": "" })
    expect(stateProps("selected")).toEqual({ "data-selected": "" })
    expect(stateProps("groupHover")).toBeUndefined()
    expect(stateProps("dark")).toBeUndefined()
    expect(stateProps("iconStart")).toBeUndefined()
    expect(stateProps("iconEnd")).toBeUndefined()
  })

  test("lists the states a recipe styles, plus added and edited ones", () => {
    let doc = setRule(emptyDoc(), { recipe: "button", scope: "base", state: "active" }, "opacity", "0.8")
    expect(recipeStates(recipes.button!, doc, ["focusVisible"])).toEqual([
      "",
      "hover",
      "focusVisible",
      "active",
      "expanded",
      "disabled",
    ])
    doc = emptyDoc()
    expect(recipeStates(recipes.button!, doc)).not.toContain("icon")
  })

  test("compound scopes target the combination of variant classes", () => {
    const doc = setRule(emptyDoc(), { recipe: "button", scope: "variant:ghost+size:sm", state: "hover" }, "gap", "1")
    expect(generateCss(doc)).toContain(".button--variant_ghost:where(.button--size_sm):is(:hover, [data-hover])")
    expect(toPresetObject(doc).recipes.button.compoundVariants).toEqual([
      { variant: "ghost", size: "sm", css: { _hover: { gap: "1" } } },
    ])
  })
})

describe("defineComponentMatrix", () => {
  const meta: RecipeMeta = {
    key: "button",
    className: "button",
    slots: undefined,
    variantMap: { size: ["sm", "md"], variant: ["solid", "outline"], icon: ["true", "false"] },
    defaultVariants: { variant: "outline", size: "md" },
    config: {},
  }
  const recipe = {
    variantKeys: ["size", "variant", "icon"],
    raw: (props?: { size?: "sm" | "md"; variant?: "solid" | "outline"; icon?: boolean }) => props,
  }
  const states = ["", "hover"]
  const names = (axes: { name: string }[]) => axes.map((axis) => axis.name)
  const render = () => null

  test("alternates state and variants between rows and columns by default", () => {
    const { x, y } = resolveAxes(defineComponentMatrix({ recipe, render }), meta, states)
    expect(names(y)).toEqual(["state", "size"])
    expect(names(x)).toEqual(["variant", "icon"])
    expect(x[0]!.values).toEqual(["outline", "solid"])
    expect(x[1]!.config.type).toBe("boolean")
  })

  test("places listed props first and appends the rest to the shorter axis", () => {
    const { x, y } = resolveAxes(
      defineComponentMatrix({ recipe, x: ["size"], y: ["variant", "state"], render }),
      meta,
      states,
    )
    expect(names(y)).toEqual(["variant", "state"])
    expect(names(x)).toEqual(["size", "icon"])
  })

  test("ignored props leave the axes and pass their default to every cell", () => {
    const matrix = defineComponentMatrix({
      recipe,
      props: { icon: { ignore: true, defaultValue: true }, state: { ignore: true } },
      render,
    })
    const { x, y, fixed } = resolveAxes(matrix, meta, states)
    expect([...names(x), ...names(y)]).not.toContain("icon")
    expect([...names(x), ...names(y)]).not.toContain("state")
    expect(fixed).toEqual({ icon: true, state: "" })
  })

  test("extra props, option overrides and label formatting", () => {
    const matrix = defineComponentMatrix({
      recipe,
      x: ["label"],
      props: {
        label: { type: "variant", options: ["Short", "A much longer label"], showPropName: false },
        size: { options: ["sm"], labelFormatter: (value) => `size ${String(value).toUpperCase()}` },
      },
      render: (props) => props.label,
    })
    const { x, y } = resolveAxes(matrix, meta, states)
    const axes = [...x, ...y]
    const label = axes.find((axis) => axis.name === "label")!
    const size = axes.find((axis) => axis.name === "size")!
    expect(x[0]).toBe(label)
    expect(label.values).toEqual(["Short", "A much longer label"])
    expect(label.config.showPropName).toBe(false)
    expect(size.values).toEqual(["sm"])
    expect(formatAxisValue(size, "sm")).toBe("size SM")
    expect(
      formatAxisValue(
        axes.find((axis) => axis.name === "state")!,
        "",
      ),
    ).toBe("default")
  })
})
