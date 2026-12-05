import { instantiate } from "@oxc-transform-react/binding-wasm32-wasip1/workerd"
import wasmUrl from "@oxc-transform-react/binding-wasm32-wasip1/wasm.wasm?url"

import type { TransformReact } from "./react-compiler.ts"

export async function loadReactCompiler(): Promise<TransformReact> {
  const binding = await instantiate(WebAssembly.compileStreaming(fetch(wasmUrl)))
  return binding.transformSync
}
