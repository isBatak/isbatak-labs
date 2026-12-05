import LZString from "lz-string"

import { decodeState, encodeState, presetState } from "../src/share.ts"

test("a state survives the trip through the URL hash", () => {
  const state = { ...presetState("menu"), machine: "export const machine = {}" }
  const hash = `#${encodeState(state)}`
  expect(hash).toMatch(/^#[A-Za-z0-9+\-$]+$/)
  expect(decodeState(hash)).toEqual(state)
})

test("a preset state starts from the preset source with the published machine", () => {
  const state = presetState("tabs")
  expect(state.component).toContain("tabs.connect(service, normalizeProps)")
  expect(state.machine).toBeNull()
})

test("a hash that is empty, corrupt or names an unknown preset decodes to null", () => {
  expect(decodeState("")).toBeNull()
  expect(decodeState("#not-lz")).toBeNull()
  const unknown = LZString.compressToEncodedURIComponent(
    JSON.stringify({ preset: "slider", component: "", machine: null }),
  )
  expect(decodeState(unknown)).toBeNull()
})
