import type { HookStrategy } from "../../src/index.ts"

declare module "vitest" {
  export interface ProvidedContext {
    hookStrategy: HookStrategy
  }
}
