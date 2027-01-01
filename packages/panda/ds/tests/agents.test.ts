import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { afterEach, beforeEach, expect, test } from "vitest"

import { writeAgentRules } from "../src/theme/agents"

let directory: string
let path: string

const read = () => readFileSync(path, "utf8")

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "panda-ds-agents-"))
  path = join(directory, "AGENTS.md")
})

afterEach(() => {
  rmSync(directory, { recursive: true })
})

test("creates AGENTS.md when it's missing", () => {
  writeAgentRules(directory)
  expect(read()).toMatch(/^<!-- BEGIN:panda-ds-agent-rules -->[\s\S]+<!-- END:panda-ds-agent-rules -->\n$/)
})

test("adds the block after existing content", () => {
  writeFileSync(path, "# My rules\n\n- Be kind\n")
  writeAgentRules(directory)
  expect(read()).toMatch(/^# My rules\n\n- Be kind\n\n<!-- BEGIN/)
})

test("replaces an outdated block and keeps the text around it", () => {
  writeFileSync(
    path,
    "Before\n\n<!-- BEGIN:panda-ds-agent-rules -->\nold\n<!-- END:panda-ds-agent-rules -->\n\nAfter\n",
  )
  writeAgentRules(directory)
  expect(read()).toMatch(/^Before\n\n<!-- BEGIN[\s\S]+END:panda-ds-agent-rules -->\n\nAfter\n$/)
  expect(read()).not.toContain("old")
})

test("changes nothing on the second run", () => {
  writeFileSync(path, "# My rules\n")
  writeAgentRules(directory)
  const first = read()
  writeAgentRules(directory)
  expect(read()).toBe(first)
})

test("keeps Windows line endings", () => {
  writeFileSync(path, "# My rules\r\n")
  writeAgentRules(directory)
  expect(read()).toMatch(/^# My rules\r\n\r\n<!-- BEGIN/)
  expect(read().replaceAll("\r\n", "")).not.toContain("\n")
})
