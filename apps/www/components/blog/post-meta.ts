import { posts } from "#site/content"

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" })

export const formatPostDate = (date: string) => dateFormat.format(new Date(date))

const isVisible = (post: (typeof posts)[number]) => !post.draft || process.env.NODE_ENV === "development"

export const publishedPosts = () => posts.filter(isVisible).toSorted((a, b) => b.date.localeCompare(a.date))

export const getPost = (slug: string) => posts.find((post) => post.slug === slug && isVisible(post))
