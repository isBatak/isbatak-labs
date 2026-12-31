import type { Metadata } from "next"

import type { SitePage } from "./site-pages"
import { markdownPath, SITE_NAME, SITE_URL } from "./site-url"

interface ShareImage {
  url: string
  width: number
  height: number
  alt: string
}

const defaultImage: ShareImage = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "isBatak labs: components with the hard parts done",
}

interface PageMetadataOptions extends Pick<SitePage, "path" | "title" | "description"> {
  image?: ShareImage | undefined
}

export const pageMetadata = ({ path, title, description, image = defaultImage }: PageMetadataOptions) =>
  ({
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}${path}`,
      types: { "text/markdown": `${SITE_URL}${markdownPath(path)}` },
    },
    openGraph: { type: "website", siteName: SITE_NAME, url: `${SITE_URL}${path}`, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  }) satisfies Metadata
