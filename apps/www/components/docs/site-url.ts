export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
export const SITE_NAME = "isBatak labs"
export const SITE_TITLE = "isBatak labs: headless components and a Panda CSS design system"
export const SITE_DESCRIPTION =
  "Headless components on Zag.js state machines, a Panda CSS design system, blocks to copy and developer tools, for React, Vue, Svelte and Solid."

export const markdownPath = (path: string) => (path === "/" ? "/index.md" : `${path}.md`)
