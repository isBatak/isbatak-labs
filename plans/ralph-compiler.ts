import { execFileSync, spawnSync } from "node:child_process"
import { closeSync, existsSync, openSync } from "node:fs"
import { homedir } from "node:os"
import { delimiter, join } from "node:path"

const fail = (message: string): never => {
  console.error(message)
  process.exit(1)
}

const iterations = Number(process.argv[2])
if (!Number.isInteger(iterations) || iterations < 1) fail("Usage: node plans/ralph-compiler.ts <iterations>")

const output = (command: string, args: string[]): string | undefined => {
  const result = spawnSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
  return result.status === 0 ? result.stdout.trim() : undefined
}

const has = (command: string) => spawnSync("command", ["-v", command], { shell: true, stdio: "ignore" }).status === 0

process.chdir(execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim())

const task = "plans/zag-compiler.md"
const progress = "plans/zag-compiler-progress.txt"
const mode = process.env.RALPH_PERMISSION_MODE || "auto"
const model = process.env.RALPH_MODEL || ""

if (!existsSync(task)) fail(`Task file ${task} not found.`)

const branch = execFileSync("git", ["branch", "--show-current"], { encoding: "utf8" }).trim()
if (branch === "main") fail("Refusing to run on main. Check out a feature branch first.")

const cargoBin = join(homedir(), ".cargo", "bin")
const rustupPrefix = has("brew") ? output("brew", ["--prefix", "rustup"]) : undefined
const pathPrefix =
  rustupPrefix && existsSync(join(rustupPrefix, "bin"))
    ? [join(rustupPrefix, "bin"), cargoBin]
    : existsSync(cargoBin)
      ? [cargoBin]
      : []
process.env.PATH = [...pathPrefix, process.env.PATH].join(delimiter)

if (!has("cargo")) fail("cargo not found. Install Rust first: https://rustup.rs")

const wasm =
  has("rustup") &&
  (output("rustup", ["target", "list", "--installed"]) ?? "").split("\n").includes("wasm32-unknown-unknown") &&
  has("wasm-bindgen")
    ? "yes"
    : "no"
if (wasm === "no") {
  console.log(
    "Wasm toolchain missing (rustup, wasm32-unknown-unknown target, wasm-bindgen-cli); [wasm] items will be skipped.",
  )
}

closeSync(openSync(progress, "a"))

const prompt = `Read ${task} (the plan) and ${progress} (notes from earlier iterations), then follow AGENTS.md.
You are building the Zag compiler: a Rust crate in packages/zag/compiler with a napi binding and a Vite plugin, plus apps/zag-bench and apps/zag-playground. The Decisions section of ${task} is settled; do not change it. If an item cannot be done within those decisions, mark it blocked in ${progress} with the reason and stop.
Wasm toolchain available: ${wasm}. If it is no, skip every item marked [wasm].
1. Take the first unticked item under ## Todo in ${task}, top to bottom, skipping [wasm] items when the Wasm toolchain is unavailable and any item marked blocked in ${progress}. Work only on that item.
2. Run every check in the ## Checks section of ${task} that applies to what exists so far. Fix every error, clippy lint and Panda warning. Do not weaken, skip or delete a test or a differential comparison to make it pass; a parity failure is a compiler bug.
3. Tick the item in ${task}. If it turned out bigger than one iteration, split the rest into new unticked items right below it instead of ticking it.
4. Append your progress to ${progress}: what you did, what you learned about Zag internals or OXC APIs, and anything the next iteration must know.
5. Make a git commit of that item on the current branch (${branch}). Do not push.
ONLY WORK ON A SINGLE ITEM.
If every item under ## Todo is ticked, except [wasm] items you were told to skip and items under ### Later, output <promise>COMPLETE</promise> on a line by itself. Never write that tag anywhere else in your answer.
`

const notify = (message: string) => {
  spawnSync("osascript", ["-e", `display notification "${message}" with title "Ralph"`], { stdio: "ignore" })
}

for (let i = 1; i <= iterations; i++) {
  console.log(`Iteration ${i}`)
  console.log("--------------------------------")
  const run = spawnSync("claude", ["-p", "--permission-mode", mode, ...(model ? ["--model", model] : []), prompt], {
    encoding: "utf8",
    stdio: ["inherit", "pipe", "inherit"],
    maxBuffer: 256 * 1024 * 1024,
  })
  if (run.error) fail(`claude failed to start: ${run.error.message}`)
  if (run.status !== 0) fail(`claude exited with ${run.status}`)
  const result = run.stdout
  console.log(result)

  if (result.split("\n").some((line) => line.trim() === "<promise>COMPLETE</promise>")) {
    console.log(`Plan complete after ${i} iterations, exiting.`)
    notify(`Zag compiler plan complete after ${i} iterations`)
    process.exit(0)
  }
}

console.log(`Ran ${iterations} iterations without completing the plan.`)
notify(`Stopped after ${iterations} iterations, zag compiler plan not complete`)
