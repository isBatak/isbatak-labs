import { execFileSync } from "node:child_process"
import { copyFileSync, rmSync } from "node:fs"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("..", import.meta.url))
const release = !process.argv.includes("--debug")
const profile = release ? "release" : "debug"

execFileSync("cargo", ["build", "-p", "zag_compiler_napi", ...(release ? ["--release"] : [])], {
  cwd: root,
  stdio: "inherit",
})

const libraryNames: Partial<Record<NodeJS.Platform, string>> = {
  darwin: "libzag_compiler_napi.dylib",
  linux: "libzag_compiler_napi.so",
  win32: "zag_compiler_napi.dll",
}

const library = libraryNames[process.platform]
if (!library) throw new Error(`Unsupported platform: ${process.platform}`)

const output = `zag-compiler.${process.platform}-${process.arch}.node`
rmSync(`${root}${output}`, { force: true })
copyFileSync(`${root}target/${profile}/${library}`, `${root}${output}`)
console.log(`Wrote ${output}`)
