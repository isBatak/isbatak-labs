import type { Block } from "#site/content"
import Link from "next/link"
import { styled } from "styled-system/jsx"

import { Eyebrow, Section } from "../home/section"
import { MDXContent } from "../mdx-content"
import { Icon } from "../ui/icon"
import { Prose } from "../ui/prose/prose"
import { BlockExample } from "./block-example"
import { BlockInstallation } from "./block-installation"
import { blockDemos } from "./block-demos"

const BackLink = styled(Link, {
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "2",
    textStyle: "sm",
    fontWeight: "medium",
    color: "fg.muted",
    transitionProperty: "color",
    transitionDuration: "fast",
    _hover: { color: "fg" },
  },
})

const Bone = styled("div", {
  base: {
    bg: "bg.muted",
    rounded: "l2",
    animation: "pulse",
  },
})

export function BlockPageSkeleton() {
  return (
    <Section aria-busy="true">
      <styled.div maxW="4xl" mx="auto" pt={{ base: "16", md: "28" }}>
        <Bone w="16" h="3" />
        <Bone w="2/3" h={{ base: "10", md: "14" }} mt="6" />
        <Bone w="full" h="5" mt="5" />
        <Bone w="full" h="80" mt="12" />
      </styled.div>
    </Section>
  )
}

export function BlockPage({ block }: { block: Block }) {
  const codeFiles = block.example ? [block.example, ...block.files] : block.files

  return (
    <Section>
      <styled.article maxW="4xl" mx="auto" pt={{ base: "16", md: "28" }} pb="24">
        <styled.header pb={{ base: "8", md: "10" }}>
          <styled.nav aria-label="Breadcrumb">
            <Link href="/blocks">
              <Eyebrow>Blocks</Eyebrow>
            </Link>
          </styled.nav>
          <styled.h1
            mt="5"
            textStyle={{ base: "4xl", md: "5xl" }}
            fontWeight="medium"
            lineHeight="1.05"
            letterSpacing="tighter"
            textWrap="balance"
          >
            {block.title}
          </styled.h1>
          <styled.p mt="4" maxW="2xl" textStyle={{ base: "lg", md: "xl" }} color="fg.muted" textWrap="pretty">
            {block.description}
          </styled.p>
        </styled.header>

        <BlockExample files={codeFiles}>{blockDemos[block.slug]}</BlockExample>

        <Prose>
          <MDXContent
            code={block.code}
            components={{
              BlockInstallation: () => <BlockInstallation block={block} />,
            }}
          />
        </Prose>

        <styled.footer mt="16" pt="6" borderTopWidth="1px">
          <BackLink href="/blocks">
            <Icon name="arrow-left" />
            All blocks
          </BackLink>
        </styled.footer>
      </styled.article>
    </Section>
  )
}
