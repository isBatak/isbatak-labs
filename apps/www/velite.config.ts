import { execFileSync } from "node:child_process"
import rehypeSlug from "rehype-slug"
import { defineCollection, defineConfig, s } from "velite"

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim()

function readContentDates() {
  const dates = new Map<string, string>()
  try {
    if (git("rev-parse", "--is-shallow-repository") === "true") return dates
    let date = ""
    for (const line of git("log", "--format=date:%cI", "--name-only", "--relative", "--", "content").split("\n")) {
      if (line.startsWith("date:")) date = line.slice("date:".length)
      else if (line && !dates.has(line)) dates.set(line, date)
    }
  } catch {
    return dates
  }
  return dates
}

const contentDates = readContentDates()

const updatedAt = (path: string) => contentDates.get(`content/${path}/index.mdx`)

const category = s.enum([
  "Layout",
  "Typography",
  "Buttons",
  "Date & Time",
  "Forms",
  "Collections",
  "Overlays",
  "Navigation",
  "Disclosure",
  "Feedback",
  "Data Display",
])

const status = s.enum(["new", "beta", "stable"]).optional()

const icon = s.string().optional()

const components = defineCollection({
  name: "Component",
  pattern: "components/ds/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999),
      order: s.number().default(0),
      category,
      icon,
      status,
      hidden: s.boolean().default(false),
      hero: s.boolean().default(true),
      links: s.object({
        source: s.string(),
        recipe: s.string().optional(),
        zag: s.string().url().optional(),
      }),
      path: s.path(),
      toc: s.toc(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^components\/ds\//, "")
      return { ...data, slug, updated: updatedAt(path), permalink: `/ds/components/${slug}` }
    }),
})

const prototypes = defineCollection({
  name: "Prototype",
  pattern: "components/prototypes/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999).optional(),
      order: s.number().default(0),
      category,
      icon,
      status,
      preview: s.string().optional(),
      links: s
        .object({
          source: s.string().optional(),
          storybook: s.string().optional(),
          recipe: s.string().optional(),
          ark: s.string().optional(),
        })
        .default({}),
      path: s.path(),
      toc: s.toc(),
      metadata: s.metadata(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^components\/prototypes\//, "")
      return { ...data, slug, updated: updatedAt(path), permalink: `/components/prototypes/${slug}` }
    }),
})

const styles = defineCollection({
  name: "Style",
  pattern: "styles/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999),
      order: s.number().default(0),
      icon,
      status,
      links: s.object({
        source: s.string(),
        package: s.string(),
      }),
      path: s.path(),
      toc: s.toc(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^styles\//, "")
      return { ...data, slug, updated: updatedAt(path), permalink: `/ds/styles/${slug}` }
    }),
})

const icons = defineCollection({
  name: "IconDoc",
  pattern: "icons/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999),
      order: s.number().default(0),
      icon,
      path: s.path(),
      toc: s.toc(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^icons\//, "")
      return {
        ...data,
        slug,
        updated: updatedAt(path),
        permalink: slug === "overview" ? "/ds/icons" : `/ds/icons/${slug}`,
      }
    }),
})

const guides = defineCollection({
  name: "Guide",
  pattern: "guides/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      metaTitle: s.string().max(99),
      description: s.string().max(999),
      metaDescription: s.string().max(160),
      permalink: s.string(),
      path: s.path(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^guides\//, "")
      return { ...data, slug, updated: updatedAt(path) }
    }),
})

const tools = defineCollection({
  name: "Tool",
  pattern: "tools/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      package: s.string(),
      install: s.array(s.string()).optional(),
      devDependency: s.boolean().default(true),
      description: s.string().max(999),
      metaDescription: s.string().max(160).optional(),
      order: s.number().default(0),
      category: s.string(),
      icon: s.string().default("tool"),
      logo: s.file().optional(),
      wordmark: s.file().optional(),
      color: s.string().default("gray"),
      status: s.enum(["new", "beta", "stable"]).optional(),
      href: s.string().url().optional(),
      video: s.string().optional(),
      poster: s.string().optional(),
      links: s
        .object({
          source: s.string().optional(),
          npm: s.string().url().optional(),
        })
        .default({}),
      path: s.path(),
      toc: s.toc(),
      metadata: s.metadata(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^tools\//, "")
      return {
        ...data,
        slug,
        updated: updatedAt(path),
        external: Boolean(data.href),
        permalink: data.href ?? `/tools/${slug}`,
      }
    }),
})

const posts = defineCollection({
  name: "Post",
  pattern: "blog/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999),
      metaDescription: s.string().max(160).optional(),
      date: s.isodate(),
      draft: s.boolean().default(false),
      video: s.string().optional(),
      poster: s.string().optional(),
      path: s.path(),
      toc: s.toc(),
      metadata: s.metadata(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^blog\//, "")
      return { ...data, slug, updated: updatedAt(path), permalink: `/blog/${slug}` }
    }),
})

const blocks = defineCollection({
  name: "Block",
  pattern: "blocks/*/index.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999),
      metaDescription: s.string().max(160).optional(),
      order: s.number().default(0),
      category,
      icon: s.string().default("components"),
      component: s.string(),
      files: s.array(s.string()).min(1),
      example: s.string().optional(),
      dependencies: s.array(s.string()),
      devDependencies: s.array(s.string()).default([]),
      presets: s.array(s.object({ package: s.string(), name: s.string() })).default([]),
      check: s.string(),
      path: s.path(),
      toc: s.toc(),
      metadata: s.metadata(),
      raw: s.raw(),
      code: s.mdx(),
    })
    .transform(({ path, ...data }) => {
      const slug = path.replace(/^blocks\//, "")
      return { ...data, slug, updated: updatedAt(path), permalink: `/blocks/${slug}` }
    }),
})

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: { blocks, components, guides, icons, posts, prototypes, styles, tools },
  mdx: {
    rehypePlugins: [rehypeSlug],
  },
})
