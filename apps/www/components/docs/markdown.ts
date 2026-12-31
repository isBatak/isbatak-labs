import { blocks, components, guides, icons, prototypes, styles, tools } from "#site/content"
import manifest from "@isbatak/compositions/manifest.json"

import api from "../../data/api.json"
import { blockPrompt, blockRegistryUrl } from "../blocks/block-meta"
import { publishedPosts } from "../blog/post-meta"
import { demoSource } from "../ds/demo-source"
import { apiOf } from "../ds/ds-api-data"
import { type DsFrameworkId, dsComponentPath, dsFrameworkIds } from "../ds/ds-framework"
import type { ExampleSettings } from "../examples/controls"
import { exampleSnippet } from "../examples/snippet"
import { REPO_URL } from "../layout/site-links"
import { type ApiMember, formatType } from "./api-table"
import { componentMeta, componentOf } from "./component-meta"
import type { ExampleFiles } from "./framework-code"
import { llmsText, pageLink } from "./llms"
import { registryUrl } from "./registry"
import { siteSections } from "./site-pages"
import { SITE_URL } from "./site-url"
import type { ApiId, FrameworkId, StylingId } from "./variant"

type Attributes = Record<string, string>

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code}\n\`\`\``

const parseAttributes = (source: string): Attributes =>
  Object.fromEntries(Array.from(source.matchAll(/(\w+)(?:="([^"]*)")?/g), ([, key = "", value = ""]) => [key, value]))

type ApiExamples = Partial<Record<FrameworkId, Record<StylingId, ExampleFiles>>>

const variantsOf = (id: string) => {
  const example = manifest.examples.find((entry) => entry.id === id)
  return manifest.apis.flatMap((api) =>
    manifest.frameworks.flatMap((framework) =>
      manifest.stylings.flatMap((styling) => {
        const files = (example?.apis[api.id as ApiId] as ApiExamples | undefined)?.[framework.id as FrameworkId]?.[
          styling.id as StylingId
        ]
        return files
          ? [
              {
                api,
                framework,
                styling,
                files,
                variant: {
                  id,
                  api: api.id as ApiId,
                  framework: framework.id as FrameworkId,
                  styling: styling.id as StylingId,
                },
              },
            ]
          : []
      }),
    ),
  )
}

const installation = ({ id = "" }: Attributes) =>
  [
    "Add the component with the shadcn CLI, using the registry item for your framework, styling and API (Zag or ark-kit):",
    fence(
      "sh",
      variantsOf(id)
        .map(
          ({ api, framework, styling, variant }) =>
            `# ${framework.label}, ${styling.label}, ${api.label}\npnpm dlx shadcn@latest add ${registryUrl(variant)}`,
        )
        .join("\n\n"),
    ),
    `With Panda CSS, add \`"${componentMeta[componentOf(id)].pandaPackage}"\` to \`presets\` in your Panda config, or import \`${componentMeta[componentOf(id)].preset}\` from it and add that instead.`,
    "Preact with ark-kit uses the React components through `preact/compat`, so alias `react` and `react-dom` to `preact/compat` unless `@preact/preset-vite` already does.",
  ].join("\n\n")

const frameworkInstall = ({ id = "" }: Attributes) =>
  fence(
    "sh",
    variantsOf(id)
      .filter(({ styling }) => styling.id === "css")
      .map(
        ({ api, framework, files }) => `# ${framework.label}, ${api.label}\npnpm add ${files.dependencies.join(" ")}`,
      )
      .join("\n\n"),
  )

const exampleCode = ({ id = "" }: Attributes) =>
  [
    "Full source for each framework, as shadcn registry items:",
    variantsOf(id)
      .filter(({ styling }) => styling.id === "css")
      .map(({ api, framework, variant }) => `- [${framework.label}, ${api.label}](${registryUrl(variant)})`)
      .join("\n"),
  ].join("\n\n")

const escapeCell = (value: string) => value.replaceAll("|", "\\|").replaceAll("\n", " ")

const membersTable = (label: string, members: Record<string, ApiMember>) =>
  [
    `| ${label} | Type | Default | Description |`,
    "| --- | --- | --- | --- |",
    ...Object.entries(members).map(
      ([key, member]) =>
        `| \`${key}\` | \`${escapeCell(formatType(member.type))}\` | ${member.defaultValue ? `\`${escapeCell(member.defaultValue)}\`` : "—"} | ${escapeCell(member.description)} |`,
    ),
  ].join("\n")

const apiTable = ({ name = "", kind = "" }: Attributes) =>
  membersTable(
    kind === "context" ? "Prop" : "Property",
    api[name as keyof typeof api]?.[kind as "context" | "api"] ?? {},
  )

const packageInstall = (attributes: Attributes) =>
  fence("sh", `pnpm add ${"dev" in attributes ? "-D " : ""}${attributes.name}`)

type Renderer = (attributes: Attributes) => string | Promise<string>
type Renderers = Record<string, Renderer>

const sharedRenderers: Renderers = {
  ApiTable: apiTable,
  CodeFile: ({ name }) => `**${name}**`,
  Editor: ({ name }) => `- **${name}**: `,
  ExampleCode: exampleCode,
  FaqItem: ({ question }) => `### ${question}`,
  FrameworkInstall: frameworkInstall,
  Installation: installation,
  PackageInstall: packageInstall,
  Tab: ({ label }) => `#### ${label}`,
}

async function renderProse(prose: string, renderers: Renderers) {
  const tags = [...prose.matchAll(/<(\/?)([A-Z]\w*)([^>]*?)\/?>/g)]
  const rendered = await Promise.all(
    tags.map(([, closing, tag = "", attributes = ""]) =>
      closing ? "" : (renderers[tag]?.(parseAttributes(attributes)) ?? ""),
    ),
  )
  return tags
    .reduceRight(
      (text, match, index) => text.slice(0, match.index) + rendered[index] + text.slice(match.index + match[0].length),
      prose,
    )
    .replaceAll("](/", `](${SITE_URL}/`)
}

const parseSettings = (attributes: string): ExampleSettings => {
  const source = attributes.match(/settings=\{(\{[\s\S]*?\})\}/)?.[1]
  return source ? (new Function(`return (${source})`)() as ExampleSettings) : {}
}

const exampleSnippets = (attributes: string) => {
  const settings = parseSettings(attributes)
  const id = parseAttributes(attributes).id ?? ""
  const snippet = (api: ApiId) =>
    exampleSnippet({ id, framework: "react", styling: "panda", api, settings, values: settings })
  const zag = snippet("zag")
  const ark = snippet("ark")
  return ["With Zag (React):", fence(zag.lang, zag.code), "With ark-kit (React):", fence(ark.lang, ark.code)].join(
    "\n\n",
  )
}

const renderExamples = (raw: string) =>
  raw.replace(
    /<Example\b([^>]*[^>/])>([\s\S]*?)<\/Example>/g,
    (_, attributes: string, body: string) => `${body.trim()}\n\n${exampleSnippets(attributes)}\n`,
  )

const literals = /(^[ \t]*```[\s\S]*?^[ \t]*```|`[^`\n]+`)/m

async function renderBody(raw: string, renderers: Renderers) {
  const parts = renderExamples(raw.replaceAll(/^export const \w+ =\s*"[^"]*"\n/gm, "")).split(literals)
  const rendered = await Promise.all(
    parts.map((part, index) => (index % 2 === 1 ? part : renderProse(part, renderers))),
  )
  return rendered.join("")
}

interface MarkdownDoc {
  title: string
  description?: string | undefined
  raw: string
}

async function toMarkdown({ title, description, raw }: MarkdownDoc, renderers: Renderers = {}) {
  const body = await renderBody(raw, { ...sharedRenderers, ...renderers })
  return `${[`# ${title}`, description, body]
    .filter(Boolean)
    .join("\n\n")
    .replaceAll(/\n{3,}/g, "\n\n")
    .trim()}\n`
}

const frameworkLabel = (id: DsFrameworkId) => manifest.frameworks.find((framework) => framework.id === id)?.label

const dsExample =
  (framework: DsFrameworkId): Renderer =>
  async ({ id = "" }) => {
    const demo = manifest.ds.find((entry) => entry.id === id)
    if (!demo) return fence("tsx", (await demoSource(id)).trimEnd())
    const file = (demo.frameworks as Partial<Record<DsFrameworkId, { lang: string; code: string }>>)[framework]
    return file ? fence(file.lang, file.code.trimEnd()) : `Not available for ${frameworkLabel(framework)} yet.`
  }

const dsApiTables = (slug: string, framework: DsFrameworkId) =>
  [
    "Every part also accepts `asChild` and `render`.",
    framework === "vue" &&
      "In Vue, callbacks are emits (`onValueChange` is `@value-change`), and controlled values bind with `v-model`.",
    ...(apiOf(slug)?.parts ?? [])
      .filter((part) => framework === "react" || !part.name.endsWith("Context"))
      .map((part) => `### ${part.name}\n\n${membersTable("Prop", part.props)}`),
  ]
    .filter(Boolean)
    .join("\n\n")

const recipeVariants = (slug: string) =>
  [
    "| Variant | Values | Default |",
    "| --- | --- | --- |",
    ...Object.entries(apiOf(slug)?.variants ?? {}).map(
      ([name, { values, defaultValue }]) =>
        `| \`${name}\` | ${values.map((value) => `\`${value}\``).join(", ")} | ${defaultValue ? `\`${defaultValue}\`` : "—"} |`,
    ),
  ].join("\n")

const repoLink = (label: string, path: string | undefined) => path && `[${label}](${REPO_URL}/tree/main/${path})`

const withLinks = (raw: string, links: (string | undefined)[]) => `${links.filter(Boolean).join(" · ")}\n\n${raw}`

const componentMarkdown = (component: (typeof components)[number], framework: DsFrameworkId) => {
  const { slug, hero, links, raw } = component
  const usage = hero && manifest.ds.some((demo) => demo.id === slug) ? `## Usage\n\n<Example id="${slug}" />\n\n` : ""
  return toMarkdown(
    {
      ...component,
      title: `${component.title} (${frameworkLabel(framework)})`,
      raw: withLinks(`${usage}${raw}`, [
        repoLink("Source", links.source.replace("packages/ui/react/", `packages/ui/${framework}/`)),
        repoLink("Recipe", links.recipe),
        links.zag && `[Zag docs](${links.zag})`,
      ]),
    },
    {
      Api: () => dsApiTables(slug, framework),
      Example: dsExample(framework),
      RecipeVariants: () => recipeVariants(slug),
    },
  )
}

const blockMarkdown = (block: (typeof blocks)[number]) =>
  toMarkdown(block, {
    BlockInstallation: async () =>
      [
        fence("sh", `pnpm dlx shadcn@latest add ${blockRegistryUrl(block)}`),
        "Prompt for a coding agent:",
        fence("text", await blockPrompt(block)),
      ].join("\n\n"),
  })

const pages = new Map<string, () => Promise<string>>([
  ["/", async () => llmsText()],
  ...siteSections.map(({ path, title, description, pages: children }) => {
    const raw = children.map(pageLink).join("\n")
    return [path, () => toMarkdown({ title, description, raw })] as const
  }),
  ...guides.map((doc) => [doc.permalink, () => toMarkdown(doc)] as const),
  ...components.flatMap((component) => [
    [component.permalink, () => componentMarkdown(component, "react")] as const,
    ...dsFrameworkIds.map(
      (framework) =>
        [dsComponentPath(framework, component.slug), () => componentMarkdown(component, framework)] as const,
    ),
  ]),
  ...styles.map(
    (doc) =>
      [
        doc.permalink,
        () =>
          toMarkdown(
            { ...doc, raw: withLinks(doc.raw, [repoLink("Source", doc.links.source)]) },
            { Example: dsExample("react") },
          ),
      ] as const,
  ),
  ...icons.map((doc) => [doc.permalink, () => toMarkdown(doc, { Example: dsExample("react") })] as const),
  ...prototypes.map((doc) => [doc.permalink, () => toMarkdown(doc)] as const),
  ...blocks.map((block) => [block.permalink, () => blockMarkdown(block)] as const),
  ...tools.filter((tool) => !tool.external).map((tool) => [tool.permalink, () => toMarkdown(tool)] as const),
  ...publishedPosts().map((post) => [post.permalink, () => toMarkdown(post)] as const),
])

export const markdownPaths = () => [...pages.keys()]

export const getMarkdown = (path: string) => pages.get(path)?.()

export const notFoundMarkdown = () => `# Page not found

There is no page at this address. Try one of these:

${siteSections.map(pageLink).join("\n")}
- [All pages, for agents](${SITE_URL}/llms.txt)
- [Sitemap](${SITE_URL}/sitemap.xml)
`
