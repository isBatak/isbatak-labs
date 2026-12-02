declare module "*?zag=compiled" {
  const component: unknown
  export default component
}

declare var __zagCompiledModules: Set<string> | undefined

declare var __zagHookModules: Set<string> | undefined

declare var __zagReactCompiledModules: Set<string> | undefined
