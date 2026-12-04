#!/usr/bin/env bash
set -euo pipefail

if [ -z "${1:-}" ]; then
  echo "Usage: $0 <iterations>"
  exit 1
fi

cd "$(git rev-parse --show-toplevel)"

task="plans/zag-compiler.md"
progress="plans/zag-compiler-progress.txt"
mode="${RALPH_PERMISSION_MODE:-auto}"
model="${RALPH_MODEL:-}"

if [ ! -f "$task" ]; then
  echo "Task file $task not found."
  exit 1
fi

branch="$(git branch --show-current)"
if [ "$branch" = "main" ]; then
  echo "Refusing to run on main. Check out a feature branch first."
  exit 1
fi

if ! command -v cargo >/dev/null; then
  echo "cargo not found. Install Rust first: https://rustup.rs"
  exit 1
fi

wasm="no"
if command -v rustup >/dev/null &&
  rustup target list --installed | grep -q '^wasm32-unknown-unknown$' &&
  command -v wasm-bindgen >/dev/null; then
  wasm="yes"
else
  echo "Wasm toolchain missing (rustup, wasm32-unknown-unknown target, wasm-bindgen-cli); [wasm] items will be skipped."
fi

touch "$progress"

for ((i = 1; i <= $1; i++)); do
  echo "Iteration $i"
  echo "--------------------------------"
  result=$(claude -p --permission-mode "$mode" ${model:+--model "$model"} "Read $task (the plan) and $progress (notes from earlier iterations), then follow AGENTS.md.
You are building the Zag compiler: a Rust crate in packages/zag/compiler with a napi binding and a Vite plugin, plus apps/zag-bench and apps/zag-playground. The Decisions section of $task is settled; do not change it. If an item cannot be done within those decisions, mark it blocked in $progress with the reason and stop.
Wasm toolchain available: $wasm. If it is no, skip every item marked [wasm].
1. Take the first unticked item under ## Todo in $task, top to bottom, skipping [wasm] items when the Wasm toolchain is unavailable and any item marked blocked in $progress. Work only on that item.
2. Run every check in the ## Checks section of $task that applies to what exists so far. Fix every error, clippy lint and Panda warning. Do not weaken, skip or delete a test or a differential comparison to make it pass; a parity failure is a compiler bug.
3. Tick the item in $task. If it turned out bigger than one iteration, split the rest into new unticked items right below it instead of ticking it.
4. Append your progress to $progress: what you did, what you learned about Zag internals or OXC APIs, and anything the next iteration must know.
5. Make a git commit of that item on the current branch ($branch). Do not push.
ONLY WORK ON A SINGLE ITEM.
If every item under ## Todo is ticked, except [wasm] items you were told to skip and items under ### Later, output <promise>COMPLETE</promise> on a line by itself. Never write that tag anywhere else in your answer.
")

  echo "$result"

  if grep -qx '[[:space:]]*<promise>COMPLETE</promise>[[:space:]]*' <<<"$result"; then
    echo "Plan complete after $i iterations, exiting."
    osascript -e "display notification \"Zag compiler plan complete after $i iterations\" with title \"Ralph\"" || true
    exit 0
  fi
done

echo "Ran $1 iterations without completing the plan."
osascript -e "display notification \"Stopped after $1 iterations, zag compiler plan not complete\" with title \"Ralph\"" || true
