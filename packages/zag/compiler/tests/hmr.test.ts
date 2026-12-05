import { fileURLToPath } from "node:url"

import { createServer, type Plugin } from "vite"

const { hook, emptyMap } = vi.hoisted(() => ({
  hook: { code: "export const value = 1;" },
  emptyMap: JSON.stringify({ version: 3, sources: [], names: [], mappings: "" }),
}))

vi.mock("../src/index.ts", async (importOriginal) => {
  const original = await importOriginal<typeof import("../src/index.ts")>()
  return {
    ...original,
    transform: () => ({
      code: 'import { value } from "zag:hook/demo.js?spec=0";\nexport default value;\n',
      map: emptyMap,
      diagnostics: [],
      hooks: [{ id: "zag:hook/demo.js?spec=0", name: "demo", code: hook.code, map: emptyMap }],
      dependencies: [],
    }),
  }
})

const { default: zagCompiler } = await import("../src/vite.ts")

const id = fileURLToPath(new URL("../App.tsx", import.meta.url))

const entry: Plugin = {
  name: "entry",
  enforce: "pre",
  load: (loaded) => (loaded === id ? "useMachine" : null),
}

test("serves a changed hook module after its importer is transformed again on the dev server", async () => {
  const server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL("..", import.meta.url)),
    logLevel: "silent",
    plugins: [entry, zagCompiler()],
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const hookUrl = (code: string | undefined) => /"\/@id\/__x00__(zag:hook\/demo\.js[^"]*)"/.exec(code ?? "")?.[1]
    const first = await server.transformRequest(id)
    expect((await server.transformRequest(hookUrl(first?.code)!))?.code).toContain("value = 1")
    hook.code = "export const value = 2;"
    const app = server.moduleGraph.getModuleById(id)!
    server.moduleGraph.invalidateModule(app, new Set(), Date.now(), true)
    const second = await server.transformRequest(id)
    expect(hookUrl(second?.code)).toMatch(/[?&]t=\d+/)
    expect((await server.transformRequest(hookUrl(second?.code)!))?.code).toContain("value = 2")
  } finally {
    await server.close()
  }
})
