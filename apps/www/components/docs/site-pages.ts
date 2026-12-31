import { blocks, components, guides, icons, prototypes, styles, tools } from "#site/content"

import { publishedPosts } from "../blog/post-meta"
import { SITE_DESCRIPTION, SITE_TITLE } from "./site-url"

export interface SitePage {
  path: string
  title: string
  description?: string | undefined
  updated?: string | undefined
}

export interface SiteSection extends SitePage {
  pages: SitePage[]
}

interface ContentEntry {
  permalink: string
  title: string
  description?: string | undefined
  updated?: string | undefined
}

const toPage = ({ permalink, title, description, updated }: ContentEntry): SitePage => ({
  path: permalink,
  title,
  description,
  updated,
})

const byOrder = (a: { order: number; title: string }, b: { order: number; title: string }) =>
  a.order - b.order || a.title.localeCompare(b.title)

const latest = (pages: SitePage[]) =>
  pages
    .flatMap(({ updated }) => (updated ? [updated] : []))
    .toSorted((a, b) => Date.parse(a) - Date.parse(b))
    .at(-1)

const section = (page: Omit<SitePage, "updated">, pages: SitePage[]): SiteSection => ({
  ...page,
  updated: latest(pages),
  pages,
})

export const siteSections: SiteSection[] = [
  section(
    {
      path: "/ds/components",
      title: "Design system components",
      description: "Components built on Zag and styled with the Panda design system, for React, Vue, Solid and Svelte.",
    },
    [
      ...guides.map(toPage),
      ...components
        .filter((component) => !component.hidden)
        .toSorted((a, b) => a.title.localeCompare(b.title))
        .map(toPage),
    ],
  ),
  section(
    {
      path: "/ds/styles",
      title: "Design system styles",
      description: "Presets and layer styles on top of the Panda design system.",
    },
    styles.toSorted(byOrder).map(toPage),
  ),
  section(
    {
      path: "/ds/icons",
      title: "Icons",
      description: icons.find((doc) => doc.slug === "overview")?.description,
    },
    icons.toSorted(byOrder).map(toPage),
  ),
  section(
    {
      path: "/components",
      title: "Experiments",
      description:
        "Prototypes: new headless components built as Zag.js state machines and proposed upstream, with copy-paste code for six frameworks.",
    },
    prototypes.toSorted(byOrder).map(toPage),
  ),
  section(
    {
      path: "/blocks",
      title: "Blocks",
      description:
        "Compositions to copy into your app and make your own, from an app shell with folder tabs to time pickers.",
    },
    blocks.toSorted(byOrder).map(toPage),
  ),
  section(
    {
      path: "/tools",
      title: "Tools",
      description: "Developer tools built alongside the components: command-line helpers and bundler plugins.",
    },
    tools
      .filter((tool) => !tool.external)
      .toSorted(byOrder)
      .map(toPage),
  ),
  section(
    {
      path: "/blog",
      title: "Blog",
      description: "Notes on the details behind the components: spacing, sizing and alignment, measured and drawn.",
    },
    publishedPosts().map(toPage),
  ),
]

export const homePage: SitePage = {
  path: "/",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  updated: latest(siteSections),
}

export const sitePages: SitePage[] = [
  ...new Map(
    [homePage, ...siteSections, ...siteSections.flatMap(({ pages }) => pages)].map((page) => [page.path, page]),
  ).values(),
]

export function getSection(path: string) {
  const match = siteSections.find((entry) => entry.path === path)
  if (!match) throw new Error(`No site section at "${path}"`)
  return match
}
