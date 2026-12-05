import { execFileSync } from "node:child_process"
import { rmSync } from "node:fs"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const release = !process.argv.includes("--debug")
const profile = release ? "release" : "debug"
const target = "wasm32-unknown-unknown"

execFileSync("cargo", ["build", "-p", "zag_compiler_wasm", "--target", target, ...(release ? ["--release"] : [])], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, CARGO_PROFILE_RELEASE_STRIP: "debuginfo" },
})

rmSync(`${root}wasm`, { recursive: true, force: true })
execFileSync(
  "wasm-bindgen",
  [
    "--target",
    "web",
    "--remove-name-section",
    "--out-dir",
    "wasm",
    `target/${target}/${profile}/zag_compiler_wasm.wasm`,
  ],
  { cwd: root, stdio: "inherit" },
)
console.log("Wrote wasm/zag_compiler_wasm.js")
