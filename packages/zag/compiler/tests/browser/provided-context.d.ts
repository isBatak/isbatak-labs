import type { HookStrategy, MemoMode } from "../../src/index.ts"

declare module "vitest" {
  export interface ProvidedContext {
    hookStrategy: HookStrategy
    memo: MemoMode
  }
}
