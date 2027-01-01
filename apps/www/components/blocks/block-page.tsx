import type { Block } from "#site/content"
import { Breadcrumb } from "@isbatak/react-ui/breadcrumb"
import Link from "next/link"
import { styled } from "styled-system/jsx"

import { DocsPage } from "../layout/docs-page"
import { MDXContent } from "../mdx-content"
import { Prose } from "../ui/prose/prose"
import { BlockExample } from "./block-example"
import { BlockInstallation } from "./block-installation"
import { blockDemos } from "./block-demos"

const Bone = styled("div", {
  base: {
    bg: "bg.muted",
    rounded: "l2",
    animation: "pulse",
  },
})

export function BlockPageSkeleton() {
  return (
    <DocsPage.Columns aria-busy="true">
      <DocsPage.Article size="wide">
        <Bone w="32" h="5" />
        <Bone w="2/3" h={{ base: "10", md: "14" }} mt="8" />
        <Bone w="full" h="5" mt="4" />
        <Bone w="full" h="80" mt="10" />
      </DocsPage.Article>
    </DocsPage.Columns>
  )
}

export function BlockPage({ block }: { block: Block }) {
  const codeFiles = block.example ? [block.example, ...block.files] : block.files

  return (
    <DocsPage.Columns>
      <DocsPage.Article size="wide">
        <Breadcrumb.Root>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link asChild>
                <Link href="/blocks">Blocks</Link>
              </Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator>/</Breadcrumb.Separator>
            <Breadcrumb.Item>
              <Breadcrumb.CurrentLink>{block.title}</Breadcrumb.CurrentLink>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>

        <styled.h1 mt="8" textStyle={{ base: "4xl", md: "5xl" }} fontWeight="semibold" letterSpacing="tight">
          {block.title}
        </styled.h1>
        <styled.p mt="4" color="fg.muted" textStyle="md" lineHeight="1.8" maxW="2xl">
          {block.description}
        </styled.p>

        <styled.div mt="10" mb="8">
          <BlockExample slug={block.slug} files={codeFiles}>
            {blockDemos[block.slug]}
          </BlockExample>
        </styled.div>

        <Prose>
          <MDXContent
            code={block.code}
            components={{
              BlockInstallation: () => <BlockInstallation block={block} />,
            }}
          />
        </Prose>
      </DocsPage.Article>
      <DocsPage.Toc toc={block.toc} />
    </DocsPage.Columns>
  )
}
