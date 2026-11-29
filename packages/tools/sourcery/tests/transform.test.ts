import { injectClient } from "../src/core/inject"
import { isExcluded, resolveOptions } from "../src/core/options"
import { transformJsx } from "../src/core/transform"

const root = "/project"
const attribute = "data-sourcery"

function transform(code: string, file = "/project/app/page.tsx") {
  return transformJsx({ code, file, root, attribute })?.code
}

describe("transformJsx", () => {
  test("tags elements with their location at the end of the opening tag", () => {
    const code = `export const Page = () => (\n  <main>\n    <h1 className="title">Hi</h1>\n  </main>\n)`
    expect(transform(code)).toBe(
      `export const Page = () => (\n  <main data-sourcery="app/page.tsx:2:3">\n    <h1 className="title" data-sourcery="app/page.tsx:3:5">Hi</h1>\n  </main>\n)`,
    )
  })

  test("tags components so the attribute reaches the element they render", () => {
    const code = `const a = <><Button {...props} /><Menu.Item/><my-el /></>`
    expect(transform(code)).toBe(
      `const a = <><Button {...props} data-sourcery="app/page.tsx:1:13" /><Menu.Item data-sourcery="app/page.tsx:1:34" /><my-el data-sourcery="app/page.tsx:1:46" /></>`,
    )
  })

  test("skips fragments, suspense and the ignored tags", () => {
    const code = `const a = <React.Fragment><Suspense><script /><Tooltip.Root>x</Tooltip.Root></Suspense></React.Fragment>`
    expect(transformJsx({ code, file: "/project/a.tsx", root, attribute, ignoreTags: ["Root"] })).toBeNull()
  })

  test("skips components that alias Fragment", () => {
    const code = [
      `import { Fragment as F } from "react"`,
      `const Wrapper = tooltip ? Tooltip : React.Fragment`,
      `const Outer = (as ?? Fragment) as ElementType`,
      `const a = <F><Wrapper><Outer><b /></Outer></Wrapper></F>`,
    ].join("\n")
    expect(transform(code)).toBe(code.replace("<b />", `<b data-sourcery="app/page.tsx:4:30" />`))
  })

  test("skips components that default to Fragment", () => {
    const code = [
      `function Body({ rows, RowProvider = Fragment }: Props) {`,
      `  return rows.map((row) => <RowProvider key={row.id} {...(RowProvider !== Fragment && { row })}><tr /></RowProvider>)`,
      `}`,
    ].join("\n")
    expect(transform(code)).toBe(
      code
        .replace("{...(RowProvider !== Fragment && { row })}", (spread) =>
          spread
            .replace("{...", `{...(({ "data-sourcery": __sourcery0, ...props }) => props)((`)
            .replace(/}$/, ") ?? {})}"),
        )
        .replace("<tr />", `<tr data-sourcery="app/page.tsx:2:97" />`),
    )
  })

  test("guards components bound from params, which may be Fragment at runtime", () => {
    const code = `const Body = ({ Row, ...props }) => <><Row /><props.as.Item></props.as.Item><span /></>`
    const output = transform(code) ?? ""
    expect(output).toBe(
      `const Body = ({ Row, ...props }) => <><Row {...(Row === globalThis.Symbol.for("react.fragment") ? null : { "data-sourcery": "app/page.tsx:1:39" })} /><props.as.Item {...(props.as.Item === globalThis.Symbol.for("react.fragment") ? null : { "data-sourcery": "app/page.tsx:1:46" })}></props.as.Item><span data-sourcery="app/page.tsx:1:77" /></>`,
    )
    const guard = (component: unknown) =>
      new Function("Row", `return (${output.slice(output.indexOf("(Row ==="), output.indexOf(")} />") + 1)})`)(
        component,
      )
    expect(guard(Symbol.for("react.fragment"))).toBeNull()
    expect(guard("div")).toEqual({ "data-sourcery": "app/page.tsx:1:39" })
  })

  test("guards locals read from values or hooks, but not component definitions", () => {
    const code = [
      `const A = props.RowProvider`,
      `const B = useRowProvider()`,
      `const C = table.options.meta?.RowProvider`,
      `const D = memo(Inner)`,
      `const E = () => null`,
      `const a = <><A /><B /><C /><D /><E /></>`,
    ].join("\n")
    const output = transform(code) ?? ""
    for (const name of ["A", "B", "C"])
      expect(output).toContain(`<${name} {...(${name} === globalThis.Symbol.for("react.fragment")`)
    expect(output).toContain(`<D data-sourcery="app/page.tsx:6:28" />`)
    expect(output).toContain(`<E data-sourcery="app/page.tsx:6:33" />`)
  })

  test.each([[`import { Symbol } from "x"`], [`function Symbol() {}`], [`const Symbol = { for: () => "local" }`]])(
    "guards with the global Symbol when the module shadows it: %s",
    (declaration) => {
      const code = [declaration, `const Body = (props) => {`, `  const C = props.as`, `  return <C />`, `}`].join("\n")
      const output = transform(code) ?? ""
      expect(output).toBe(
        code.replace(
          "<C />",
          `<C {...(C === globalThis.Symbol.for("react.fragment") ? null : { "data-sourcery": "app/page.tsx:4:10" })} />`,
        ),
      )
      expect(output.match(/\bSymbol\b/g)).toHaveLength(2)
      const guard = output.slice(output.indexOf("(C ==="), output.indexOf(")} />") + 1)
      const run = (component: unknown) =>
        new Function("C", `const Symbol = { for: () => "local" }; return (${guard})`)(component)
      expect(run(globalThis.Symbol.for("react.fragment"))).toBeNull()
      expect(run("local")).toEqual({ "data-sourcery": "app/page.tsx:4:10" })
    },
  )

  test("strips its attributes from props spread onto a fragment", () => {
    const code = `const a = <Fragment {...rest}>{value}</Fragment>`
    const output = transformJsx({
      code,
      file: "/project/a.tsx",
      root,
      attribute,
      styled: { attribute: `${attribute}-styled`, modules: null },
    })?.code
    expect(output).toBe(
      `const a = <Fragment {...(({ "data-sourcery": __sourcery0, "data-sourcery-styled": __sourcery1, ...props }) => props)((rest) ?? {})}>{value}</Fragment>`,
    )
    const spread = output?.slice(output.indexOf("{...") + 4, output.indexOf("}>{")) ?? ""
    const run = new Function("rest", `return ${spread}`)
    expect(run({ "data-sourcery": "x", "data-sourcery-styled": "y", ref: 1 })).toEqual({ ref: 1 })
    expect(run(null)).toEqual({})
  })

  test("keeps an attribute that is already there", () => {
    expect(transform(`const a = <div data-sourcery="x" />`)).toBeUndefined()
  })

  test("counts columns in characters, not bytes", () => {
    expect(transform(`const ž = "čć 😀"; const a = <b />`)).toBe(
      `const ž = "čć 😀"; const a = <b data-sourcery="app/page.tsx:1:30" />`,
    )
  })

  test("parses TypeScript generics in tsx files", () => {
    const code = `function f<T,>(value: T) { return <p>{String(value as unknown)}</p> }`
    expect(transform(code)).toContain(`<p data-sourcery="app/page.tsx:1:35">`)
  })

  test("returns null for files it cannot parse or does not handle", () => {
    expect(transform(`const a = <div`)).toBeUndefined()
    expect(transform(`const a = <div />`, "/project/app/page.ts")).toBeUndefined()
    expect(transform(`const a = 1`)).toBeUndefined()
  })

  test("records paths relative to the root", () => {
    expect(transform(`const a = <i />`, "/elsewhere/lib/icon.jsx")).toContain(
      `data-sourcery="../elsewhere/lib/icon.jsx:1:11"`,
    )
  })
})

describe("injectClient", () => {
  const options = { port: 5678, attribute, styledAttribute: null, styledHotKey: "altKey" as const, hotKeys: null }

  test("injects after directives without adding lines", () => {
    const code = `"use client"\n\nexport function Providers() {}`
    const output = injectClient(code, "/project/providers.tsx", options)
    expect(
      output.startsWith(`"use client";import { startSourcery as __startSourcery } from "@isbatak/sourcery/client";`),
    ).toBe(true)
    expect(output.split("\n")).toHaveLength(code.split("\n").length)
  })

  test("injects at the top when there is no directive", () => {
    const output = injectClient(`export const a = 1`, "/project/entry.ts", options)
    expect(output).toBe(
      `import { startSourcery as __startSourcery } from "@isbatak/sourcery/client";__startSourcery({"port":5678,"attribute":"data-sourcery","styledAttribute":null,"styledHotKey":"altKey","hotKeys":null});export const a = 1`,
    )
  })
})

describe("isExcluded", () => {
  const options = resolveOptions({ root, exclude: ["/packages/"] })

  test("skips node_modules and excluded fragments", () => {
    expect(isExcluded("/project/node_modules/react/index.js", options)).toBe(true)
    expect(isExcluded("/repo/packages/ui/button.tsx", options)).toBe(true)
    expect(isExcluded("/project/app/page.tsx", options)).toBe(false)
  })
})

describe("panda factories", () => {
  const styled = { attribute: "data-sourcery-styled", modules: null }

  function tag(code: string, file = "/project/app/ui.tsx") {
    return transformJsx({ code, file, root, attribute, styled })?.code
  }

  test("adds defaultProps to styled() calls, filling in the missing arguments", () => {
    const code = `import { styled } from "styled-system/jsx"\nexport const Box = styled("div")\nexport const Card = styled("div", card)`
    expect(tag(code, "/project/app/ui.ts")).toBe(
      `import { styled } from "styled-system/jsx"\nexport const Box = styled("div", undefined, { defaultProps: { "data-sourcery-styled": "app/ui.ts:2:20" } })\nexport const Card = styled("div", card, { defaultProps: { "data-sourcery-styled": "app/ui.ts:3:21" } })`,
    )
  })

  test("merges into existing options and defaultProps", () => {
    const code = [
      `import { styled as s } from "@acme/ds/jsx"`,
      `const A = s("a", link, { dataAttr: true })`,
      `const B = s("b", bold, { defaultProps: { role: "note" } })`,
      `const C = s("i", italic, shared)`,
    ].join("\n")
    const output = tag(code) ?? ""
    expect(output).toContain(
      `s("a", link, { defaultProps: { "data-sourcery-styled": "app/ui.tsx:2:11" }, dataAttr: true })`,
    )
    expect(output).toContain(
      `s("b", bold, { defaultProps: { "data-sourcery-styled": "app/ui.tsx:3:11", role: "note" } })`,
    )
    expect(output).toContain(
      `s("i", italic, { ...shared, defaultProps: { ...shared?.defaultProps, "data-sourcery-styled": "app/ui.tsx:4:11" } })`,
    )
  })

  test("tags slot recipe context factories, destructured or not", () => {
    const code = [
      `import { createSlotRecipeContext } from "styled-system/jsx/index.mjs"`,
      `const { withProvider, withContext: consume } = createSlotRecipeContext(hint)`,
      `const Root = withProvider(Popover.Root, "root")`,
      `const Icon = consume("span", "icon", { forwardProps: ["size"] })`,
      `const ctx = createSlotRecipeContext(card)`,
      `const Body = ctx.withRootProvider(Card)`,
    ].join("\n")
    const output = tag(code) ?? ""
    expect(output).toContain(
      `withProvider(Popover.Root, "root", { defaultProps: { "data-sourcery-styled": "app/ui.tsx:3:14" } })`,
    )
    expect(output).toContain(
      `consume("span", "icon", { defaultProps: { "data-sourcery-styled": "app/ui.tsx:4:14" }, forwardProps: ["size"] })`,
    )
    expect(output).toContain(
      `ctx.withRootProvider(Card, { defaultProps: { "data-sourcery-styled": "app/ui.tsx:6:14" } })`,
    )
  })

  test("ignores styled() from other libraries and stays off by default", () => {
    expect(tag(`import styled from "styled-components"\nconst A = styled("div")`, "/project/app/ui.ts")).toBeUndefined()
    const code = `import { styled } from "styled-system/jsx"\nconst A = styled("div")`
    expect(transformJsx({ code, file: "/project/app/ui.ts", root, attribute })).toBeNull()
  })
})
