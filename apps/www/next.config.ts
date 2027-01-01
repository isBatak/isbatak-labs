import { resolve } from "node:path"
import type { NextConfig } from "next"
import { withPandaCss } from "@isbatak/panda-turbopack/next"
import { withSourcery } from "@isbatak/sourcery/next"

const exposeTestingApi = process.env.EXPOSE_TESTING_API === "1"

const acceptsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    turbopackRustReactCompiler: true,
    turbopackLazyDynamicImports: true,
    turbopackGc: true,
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
  outputFileTracingIncludes: {
    "/api/code/**": ["./components/blocks/*.tsx", "./components/ds-demos/**/*.tsx"],
  },
  // Workspace packages that export their TypeScript source
  transpilePackages: [
    "@isbatak/icons",
    "@isbatak/zag-caliper",
    "@isbatak/zag-masonry",
    "@isbatak/zag-text-flip",
    "@isbatak/zag-wheel-picker",
    "@isbatak/ark-caliper",
    "@isbatak/ark-code-preview",
    "@isbatak/ark-kit",
    "@isbatak/ark-masonry",
    "@isbatak/ark-search-input",
    "@isbatak/ark-text-flip",
    "@isbatak/ark-wheel-picker",
    "@isbatak/panda-caliper",
    "@isbatak/panda-code-preview",
    "@isbatak/panda-ds",
    "@isbatak/panda-masonry",
    "@isbatak/panda-text-flip",
    "@isbatak/panda-wheel-picker",
    "@isbatak/compositions",
    "@isbatak/react-ui",
  ],
  async redirects() {
    return [
      { source: "/ds", destination: "/ds/components", permanent: false },
      { source: "/components/ds", destination: "/ds/components", permanent: true },
      { source: "/components/ds/:slug", destination: "/ds/components/:slug", permanent: true },
      { source: "/ds/components/action-item", destination: "/ds/components/item", permanent: true },
      {
        source: "/ds/components/:framework/action-item",
        destination: "/ds/components/:framework/item",
        permanent: true,
      },
      { source: "/blocks/time-wheels", destination: "/ds/components/scroll-picker", permanent: true },
      { source: "/blocks/time-input", destination: "/ds/components/time-input", permanent: true },
      { source: "/blocks/time-picker-dropdown", destination: "/ds/components/time-input", permanent: true },
      { source: "/components/prototypes", destination: "/components", permanent: true },
      { source: "/docs/components/:slug", destination: "/components/prototypes/:slug", permanent: true },
      { source: "/docs/:path*", destination: "/components", permanent: true },
      {
        source: "/components/:slug(wheel-picker|masonry).md",
        destination: "/components/prototypes/:slug.md",
        permanent: true,
      },
      {
        source: "/components/:slug(wheel-picker|masonry)/:path*",
        destination: "/components/prototypes/:slug/:path*",
        permanent: true,
      },
      {
        source:
          "/components/prototypes/:slug/:framework(react|vue|svelte|solid|preact|lit|vanilla)/:styling(panda|css)",
        destination: "/components/prototypes/:slug/:framework/:styling/zag",
        permanent: false,
        missing: acceptsMarkdown,
      },
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/:path((?!md/).*).md", destination: "/md/:path" },
        {
          source: "/components/prototypes/:slug/:framework/:styling/:api?",
          destination: "/md/components/prototypes/:slug",
          has: acceptsMarkdown,
        },
        { source: "/", destination: "/md", has: acceptsMarkdown },
        {
          source: "/:path((?!(?:_next|api|md|r|studio)(?:/|$))[^.]+)",
          destination: "/md/:path",
          has: acceptsMarkdown,
        },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
}

const withPanda = withPandaCss(nextConfig, {
  include: ["./app/**/*.tsx", "./components/**/*.tsx"],
})

export default withSourcery(withPanda, {
  injectTo: resolve("components/providers.tsx"),
  exclude: ["/packages/"],
  hotKeys: ["altKey", "shiftKey"],
  panda: { hotKey: "metaKey" },
})
