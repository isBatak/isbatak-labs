import { execFile } from "node:child_process"
import { existsSync, watch as watchFiles } from "node:fs"
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { basename, dirname, extname } from "node:path"
import { fileURLToPath } from "node:url"
import { promisify } from "node:util"
import { createNodeDriver } from "@pandacss/compiler"
import { transformSource } from "@pandacss/transformer"
import preact from "@preact/preset-vite"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import vue from "@vitejs/plugin-vue"
import { format } from "oxfmt"
import { build } from "vite"
import solid from "@solidjs/vite-plugin"

const root = fileURLToPath(new URL("..", import.meta.url))
const watch = process.argv.includes("--watch")
const run = promisify(execFile)
const preactDir = dirname(createRequire(import.meta.url).resolve("preact/package.json"))

const stylings = [
  { id: "panda", label: "Panda CSS" },
  { id: "css", label: "CSS" },
]

const apis = [
  { id: "zag", label: "Zag" },
  { id: "ark", label: "ark-kit" },
]

const components = [
  {
    id: "wheel-picker",
    zag: "@isbatak/zag-wheel-picker",
    ark: "@isbatak/ark-wheel-picker",
    panda: "@isbatak/panda-wheel-picker",
    recipe: "wheelPicker",
    controller: "createWheelPicker",
    machine: "withPickerControls",
  },
  {
    id: "masonry",
    zag: "@isbatak/zag-masonry",
    ark: "@isbatak/ark-masonry",
    panda: "@isbatak/panda-masonry",
    recipe: "masonry",
    controller: "createMasonry",
    machine: "withMasonryControls",
  },
  {
    id: "text-flip",
    zag: "@isbatak/zag-text-flip",
    ark: "@isbatak/ark-text-flip",
    panda: "@isbatak/panda-text-flip",
    recipe: "textFlip",
    machine: "withControls",
  },
]

const componentOf = (id) => components.find((component) => id.startsWith(`${component.id}-`))

const frameworks = [
  {
    id: "react",
    ark: ["@isbatak/ark-kit", "@zag-js/react@next"],
    label: "React",
    ext: "tsx",
    lang: "tsx",
    runtime: ["react", "react-dom"],
    target: "src/components",
    exportName: (name) => name,
    external: [/^react($|\/)/, /^react-dom($|\/)/, /^@isbatak\/(react-ui|ark-kit|panda-ds|icons)($|\/)/],
    banner: '"use client";',
  },
  {
    id: "vue",
    ark: ["@isbatak/ark-kit", "@zag-js/vue@next"],
    label: "Vue",
    ext: "vue",
    lang: "vue",
    runtime: ["vue"],
    target: "src/components",
    plugins: () => [vue()],
  },
  {
    id: "svelte",
    ark: ["@isbatak/ark-kit", "@zag-js/svelte@next"],
    label: "Svelte",
    ext: "svelte",
    lang: "svelte",
    runtime: ["svelte"],
    target: "src/lib/components",
    plugins: () => [svelte()],
  },
  {
    id: "solid",
    ark: ["@isbatak/ark-kit", "@zag-js/solid@next"],
    label: "Solid",
    ext: "tsx",
    lang: "tsx",
    runtime: ["solid-js", "@solidjs/web"],
    target: "src/components",
    exportName: (name) => name,
    plugins: () => [solid()],
  },
  {
    id: "preact",
    label: "Preact",
    ark: ["@isbatak/ark-kit", "@zag-js/react@next"],
    arkSource: "react",
    ext: "tsx",
    lang: "tsx",
    runtime: ["preact", "react"],
    target: "src/components",
    exportName: (name) => name,
    plugins: () => [preact({ reactAliasesEnabled: false })],
    alias: [
      { find: /^react-dom($|\/)/, replacement: `${preactDir}/compat$1` },
      { find: /^react\/jsx-(dev-)?runtime$/, replacement: `${preactDir}/jsx-runtime` },
      { find: /^react$/, replacement: `${preactDir}/compat` },
      { find: /^preact($|\/)/, replacement: `${preactDir}$1` },
    ],
  },
  {
    id: "lit",
    label: "Lit",
    ext: "ts",
    lang: "ts",
    runtime: ["lit"],
    target: "src/components",
    exportName: (name) => name,
  },
  {
    id: "vanilla",
    label: "Vanilla",
    ext: "ts",
    lang: "ts",
    runtime: [],
    target: "src/components",
    exportName: (name) => `create${name}`,
  },
]

const pascalCase = (id) => id.replace(/(^|-)(\w)/g, (_, __, char) => char.toUpperCase())

const sourceDir = (api, framework) => (api.id === "ark" && framework.arkSource) || framework.id

const examplePath = (api, framework, id) =>
  `${root}/src/examples/${api.id}/${sourceDir(api, framework)}/${id}.${framework.ext}`

const packageName = (specifier) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/")

const dsFrameworks = ["react", "vue", "svelte", "solid"]

const dsExamplePath = (framework, id) => {
  const [name, demo = "usage"] = id.split("/")
  return `${root}/src/examples/ds/${framework.id}/${name}/${demo}.${framework.ext}`
}

const dsExportName = (id) => `${pascalCase(id.replace("/", "-"))}Demo`

async function listDsExamples() {
  const ids = new Set()
  for (const framework of dsFrameworks) {
    const dir = `${root}/src/examples/ds/${framework}`
    if (!existsSync(dir)) continue
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const name = entry.name
      for (const file of await readdir(`${dir}/${name}`)) {
        if (file.startsWith("_")) continue
        const demo = basename(file, extname(file))
        ids.add(demo === "usage" ? name : `${name}/${demo}`)
      }
    }
  }
  return [...ids].sort()
}

async function readDsExamples() {
  const ids = await listDsExamples()
  return Promise.all(
    ids.map(async (id) => {
      const entries = await Promise.all(
        frameworks
          .filter((framework) => dsFrameworks.includes(framework.id) && existsSync(dsExamplePath(framework, id)))
          .map(async (framework) => [
            framework.id,
            { lang: framework.lang, code: await readFile(dsExamplePath(framework, id), "utf8") },
          ]),
      )
      return { id, frameworks: Object.fromEntries(entries) }
    }),
  )
}

async function listExamples() {
  const files = await readdir(`${root}/src/examples/zag/react`)
  return files.filter((file) => file.endsWith(".tsx")).map((file) => basename(file, extname(file)))
}

const cacheDir = `${root}/node_modules/.cache/compositions`

const driver = await createNodeDriver({ cwd: root })

const {
  $schema: _schema,
  ignorePatterns: _ignorePatterns,
  ...formatOptions
} = JSON.parse(await readFile(`${root}/../../.oxfmtrc.json`, "utf8"))

const importsOf = (source) =>
  [...source.matchAll(/from "([^"]+)"|import "([^"]+)"/g)].map((match) => match[1] ?? match[2])

const dependenciesOf = (api, framework, source) => [
  ...new Set([
    ...importsOf(source)
      .filter((path) => !path.startsWith(".") && !path.startsWith("styled-system/"))
      .map(packageName)
      .filter((name) => !framework.runtime.includes(name)),
    ...(framework[api.id] ?? []),
  ]),
]

function splitBlocks(css) {
  const blocks = []
  let depth = 0
  let start = 0
  for (let index = 0; index < css.length; index++) {
    if (css[index] === "{") depth++
    if (css[index] === "}") depth--
    if (depth === 0 && (css[index] === "}" || css[index] === ";")) {
      blocks.push(css.slice(start, index + 1).trim())
      start = index + 1
    }
  }
  return blocks
}

const isLayer = (block, name) => block.startsWith(`@layer ${name} {`)

const paletteLayer = (base) => {
  const declarations = base.match(/--colors-color-palette-[\w-]+: [^;]+;/g) ?? []
  return `@layer base {\n  :where(html) {\n${declarations.map((declaration) => `    ${declaration}`).join("\n")}\n  }\n}`
}

async function generateStylesheet(id) {
  const outfile = `${cacheDir}/${id}.css`
  await run(`${root}/node_modules/.bin/panda`, ["cssgen", "--include", `src/examples/*/*/${id}.*`, "-o", outfile], {
    cwd: root,
  })
  const blocks = splitBlocks(await readFile(outfile, "utf8"))
    .filter((block) => !isLayer(block, "reset"))
    .map((block) => (isLayer(block, "base") ? paletteLayer(block) : block))
  return `${blocks.join("\n")}\n`
}

function compileStyles(api, framework, id, source) {
  const file = examplePath(api, framework, id)
  const compile = (code, path) => {
    const result = transformSource({ path, source: code, compiler: driver.compiler })
    const compiled = result.changed ? result.code : code
    return compiled.replace(/^([ \t]*)(import .*\n)(?![ \t]*import )/m, `$1$2$1import "./${id}.css"\n`)
  }
  const script = /(<script[^>]*>)([\s\S]*?)(<\/script>)/
  return script.test(source)
    ? source.replace(script, (_, open, body, close) => open + compile(body, `${file}.ts`) + close)
    : compile(source, file)
}

async function readExample(api, framework, id, stylesheet) {
  const source = await readFile(examplePath(api, framework, id), "utf8")
  const name = `${id}.${framework.ext}`
  const dir = `${framework.target}/${id}`
  const file = (code) => ({ name, lang: framework.lang, target: `${dir}/${name}`, code })

  const formatted = await format(name, compileStyles(api, framework, id, source), { ...formatOptions, svelte: true })
  if (formatted.errors.length)
    throw new Error(`[compositions] failed to format ${name}: ${formatted.errors[0].message}`)

  return {
    panda: {
      dependencies: dependenciesOf(api, framework, source),
      devDependencies: [componentOf(id).panda],
      files: [file(source)],
    },
    css: {
      dependencies: dependenciesOf(api, framework, formatted.code),
      devDependencies: [],
      files: [file(formatted.code), { name: `${id}.css`, lang: "css", target: `${dir}/${id}.css`, code: stylesheet }],
    },
  }
}

async function writeManifest() {
  const ids = await listExamples()
  const examples = await Promise.all(
    ids.map(async (id) => {
      const stylesheet = await generateStylesheet(id)
      const readApi = async (api) => {
        const entries = await Promise.all(
          frameworks.map(async (framework) => {
            if (!existsSync(examplePath(api, framework, id))) {
              if (api.id === "zag" || framework.ark)
                console.warn(`[compositions] ${id} has no ${framework.label} ${api.label} version`)
              return undefined
            }
            return [framework.id, await readExample(api, framework, id, stylesheet)]
          }),
        )
        return [api.id, Object.fromEntries(entries.filter(Boolean))]
      }
      return { id, apis: Object.fromEntries(await Promise.all(apis.map(readApi))) }
    }),
  )

  const ds = await readDsExamples()

  await mkdir(`${root}/dist`, { recursive: true })
  await writeFile(
    `${root}/dist/manifest.json`,
    `${JSON.stringify({ frameworks: frameworks.map(({ id, label }) => ({ id, label })), stylings, apis, examples, ds }, null, 2)}\n`,
  )
  return { ids, dsIds: ds.map(({ id }) => id) }
}

function examplesModule(framework, { ids, dsIds }) {
  const virtualId = "virtual:examples"
  const resolvedId = `\0${virtualId}`
  return {
    name: "compositions-examples",
    resolveId: (id) => (id === virtualId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined
      const available = apis.flatMap((api) =>
        ids.filter((id) => existsSync(examplePath(api, framework, id))).map((id) => ({ api, id })),
      )
      const imports = available.map(({ api, id }, index) =>
        framework.exportName
          ? `import { ${framework.exportName(pascalCase(id))} as Example${index} } from ${JSON.stringify(examplePath(api, framework, id))}`
          : `import Example${index} from ${JSON.stringify(examplePath(api, framework, id))}`,
      )
      const entries = apis.map((api) => {
        const members = available.flatMap((entry, index) =>
          entry.api === api ? [`${JSON.stringify(entry.id)}: Example${index}`] : [],
        )
        return `${api.id}: { ${members.join(", ")} }`
      })
      const ds = dsIds.filter((id) => dsFrameworks.includes(framework.id) && existsSync(dsExamplePath(framework, id)))
      const dsImports = ds.map((id, index) =>
        framework.exportName
          ? `import { ${dsExportName(id)} as Demo${index} } from ${JSON.stringify(dsExamplePath(framework, id))}`
          : `import Demo${index} from ${JSON.stringify(dsExamplePath(framework, id))}`,
      )
      const dsEntry = `ds: { ${ds.map((id, index) => `${JSON.stringify(id)}: Demo${index}`).join(", ")} }`
      return `${[...imports, ...dsImports].join("\n")}\nexport const examples = { ${[...entries, dsEntry].join(", ")} }\n`
    },
  }
}

function exampleState() {
  const prefix = "\0compositions-example:"
  const state = JSON.stringify(`${root}mount/example-state.ts`)
  const exampleFile = /\/src\/examples\/(zag|ark)\/[^/]+\/([^/.?]+)\.\w+(\?.*)?$/
  const arkSource = (component) => new RegExp(`/packages/ark/${component.id}/src/`)
  return {
    name: "compositions-example-state",
    enforce: "pre",
    resolveId(source, importer) {
      if (!importer) return undefined
      const [, api, example] = importer.match(exampleFile) ?? []
      const exampleComponent = example && componentOf(example)
      if (/(^|\/)styled-system\/recipes$/.test(source) && exampleComponent) return `${prefix}recipes:${example}`
      const component = components.find(({ zag }) => zag === source)
      if (component && api === "zag") return `${prefix}machine:${component.id}:${example}`
      if (component && arkSource(component).test(importer)) return `${prefix}machine:${component.id}:`
      return undefined
    },
    load(id) {
      if (!id.startsWith(prefix)) return undefined
      const [kind, ...rest] = id.slice(prefix.length).split(":")
      if (kind === "recipes") {
        const [example] = rest
        const { recipe } = componentOf(example)
        return [
          `import { ${recipe} as recipe } from "styled-system/recipes"`,
          `import { withRecipeControls } from ${state}`,
          `export * from "styled-system/recipes"`,
          `export const ${recipe} = withRecipeControls(recipe, ${JSON.stringify(example)})`,
        ].join("\n")
      }
      const [componentId, example] = rest
      const component = components.find(({ id }) => id === componentId)
      const exportName = component.controller ?? "machine"
      return [
        `import { ${exportName} } from ${JSON.stringify(component.zag)}`,
        `import { ${component.machine} } from ${state}`,
        `export * from ${JSON.stringify(component.zag)}`,
        `const controlled = ${component.machine}(${exportName}${example ? `, ${JSON.stringify(example)}` : ""})`,
        `export { controlled as ${exportName} }`,
      ].join("\n")
    },
  }
}

await run(`${root}/node_modules/.bin/panda`, ["codegen"], { cwd: root })

const listed = await writeManifest()

if (watch) watchFiles(`${root}/src`, { recursive: true }, () => writeManifest())

await Promise.all(
  frameworks.map((framework) =>
    build({
      root,
      configFile: false,
      logLevel: "warn",
      plugins: [exampleState(), examplesModule(framework, listed), ...(framework.plugins?.() ?? [])],
      resolve: {
        alias: [{ find: "styled-system", replacement: `${root}/styled-system` }, ...(framework.alias ?? [])],
      },
      define: { "process.env.NODE_ENV": JSON.stringify("production") },
      build: {
        outDir: "dist",
        emptyOutDir: false,
        copyPublicDir: false,
        watch: watch ? {} : null,
        lib: {
          entry: `mount/${framework.id}.${framework.ext === "tsx" ? "tsx" : "ts"}`,
          formats: ["es"],
          fileName: framework.id,
          cssFileName: framework.id,
        },
        rollupOptions: {
          external: framework.external ?? [/^@isbatak\/icons($|\/)/],
          output: { banner: framework.banner ?? '"use no memo";' },
          onLog: (level, log, handler) => log.code !== "MODULE_LEVEL_DIRECTIVE" && handler(level, log),
        },
      },
    }),
  ),
)
