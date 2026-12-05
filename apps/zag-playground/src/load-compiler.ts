import init, { type Files } from "@isbatak/zag-compiler/wasm"

export async function loadCompiler(): Promise<Files> {
  const [files] = await Promise.all([import("virtual:zag-playground/files").then((module) => module.default), init()])
  return files
}
