import { type SitePage, siteSections } from "./site-pages"
import { markdownPath, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site-url"

export const pageLink = ({ path, title, description }: SitePage) =>
  `- [${title}](${SITE_URL}${markdownPath(path)})${description ? `: ${description}` : ""}`

const usage = `## When to use this

- You need accessible components for React, Vue, Svelte or Solid and want the source in your own project.
- You style with Panda CSS and want tokens, recipes and slot recipes ready to use: \`@isbatak/panda-ds\`.
- You want behavior without styles: the experiments are Zag.js state machines with plain CSS and Panda CSS examples.
- You run Panda CSS with Next.js and Turbopack: \`@isbatak/panda-turbopack\`.
- You want to click an element in the browser and open the JSX that rendered it: \`@isbatak/sourcery\`.

## When it doesn't fit

- The design system components need Panda CSS.
- The components aren't an npm package. Their source is copied into each project.
- The blocks are React only.

## Reading these docs

Every page has a Markdown version: add \`.md\` to its URL, or request it with \`Accept: text/markdown\`. Start with [Installation](${SITE_URL}/ds/installation.md).`

export const llmsText = () =>
  `${[
    `# ${SITE_NAME}`,
    `> ${SITE_DESCRIPTION}`,
    usage,
    ...siteSections.map(
      ({ title, description, pages }) =>
        `## ${title}\n\n${description ? `${description}\n\n` : ""}${pages.map(pageLink).join("\n")}`,
    ),
  ].join("\n\n")}\n`
