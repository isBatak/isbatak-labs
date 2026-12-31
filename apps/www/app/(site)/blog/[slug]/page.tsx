import type { Metadata } from "next"
import { Suspense } from "react"

import { getPost, publishedPosts } from "../../../../components/blog/post-meta"
import { PostPageSkeleton } from "../../../../components/blog/post-page"
import { pageMetadata } from "../../../../components/docs/page-metadata"
import { SITE_URL } from "../../../../components/docs/site-url"
import { PostDetails } from "./post-details"

interface PostRouteProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return publishedPosts().map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PostRouteProps): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  const metadata = pageMetadata({
    path: post.permalink,
    title: post.title,
    description: post.metaDescription ?? post.description,
    image: post.poster ? { url: `${SITE_URL}${post.poster}`, width: 1920, height: 1440, alt: post.title } : undefined,
  })
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated,
      videos: post.video
        ? [{ url: `${SITE_URL}${post.video}`, type: "video/mp4", width: 1920, height: 1440 }]
        : undefined,
    },
  }
}

export default function PostRoute({ params }: PostRouteProps) {
  return (
    <Suspense fallback={<PostPageSkeleton />}>
      <PostDetails params={params} />
    </Suspense>
  )
}
