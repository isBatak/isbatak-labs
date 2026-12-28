import type { Component } from "svelte"
import { compile } from "svelte/compiler"

/** Compiles a template that uses the given names, which it takes as props. */
export function component(template: string, names: string[], runtime: object, generate: "client" | "server") {
  const source = `<script>let { ${names.join(", ")} } = $props()</script>\n${template}`
  const { js } = compile(source, { generate, runes: true, name: "Fixture", filename: "fixture.svelte", dev: false })
  const body = js.code.replace(/^import .*$/gm, "").replace("export default function", "return function")
  return new Function("$", body)(runtime) as Component<any>
}
