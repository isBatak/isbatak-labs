import type { Metadata } from "next"
import Link from "next/link"
import { styled } from "styled-system/jsx"

import { sortedBlocks } from "../../../components/blocks/block-meta"
import { Eyebrow, Section } from "../../../components/home/section"
import { Icon, type IconName } from "../../../components/ui/icon"

export const metadata: Metadata = {
  title: "Blocks",
  description:
    "Compositions to copy into your app and make your own, from an app shell with folder tabs to time pickers.",
}

const Card = styled(
  Link,
  {
    base: {
      display: "flex",
      alignItems: "flex-start",
      gap: "5",
      p: "6",
      borderRadius: "l3",
      borderWidth: "1px",
      borderColor: "transparent",
      outline: "none",
      transitionProperty: "background, border-color, box-shadow, translate",
      transitionDuration: "moderate",
      _hover: { bg: "bg", borderColor: "border.emphasized", shadow: "md", translate: "0 -2px" },
      focusVisibleRing: "outside",
    },
  },
  { defaultProps: { prefetch: true } },
)

export default function BlocksPage() {
  return (
    <Section>
      <styled.div pt={{ base: "16", md: "28" }} pb={{ base: "10", md: "14" }} maxW="2xl">
        <Eyebrow>Blocks</Eyebrow>
        <styled.h1
          mt="4"
          textStyle={{ base: "4xl", md: "5xl" }}
          fontWeight="medium"
          lineHeight="1.05"
          letterSpacing="tighter"
          textWrap="balance"
        >
          Compositions to copy and make your own.
        </styled.h1>
        <styled.p mt="5" maxW="lg" color="fg.muted" lineHeight="1.7" textWrap="pretty">
          Bigger pieces assembled from the design system components. Copy the prompt into your coding agent, or add one
          with the shadcn CLI, and the source lands in your project where you can change anything. They are React and
          Ark UI for now, styled with the design system recipes.
        </styled.p>
      </styled.div>

      <styled.div pb="24">
        <styled.p fontFamily="mono" textStyle="overline" color="fg.subtle" pb="4">
          All blocks
        </styled.p>
        <styled.div
          display="grid"
          gridTemplateColumns={{ base: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }}
          gap="2"
          mx="-6"
        >
          {sortedBlocks().map((block) => (
            <Card key={block.slug} href={block.permalink}>
              <styled.span flexShrink="0" mt="0.5" color="fg.muted">
                <Icon name={block.icon as IconName} size="2xl" />
              </styled.span>
              <styled.div minW="0">
                <styled.h2 textStyle="xl" fontWeight="medium" letterSpacing="tight">
                  {block.title}
                </styled.h2>
                <styled.p mt="1.5" textStyle="md" lineHeight="1.6" color="fg.muted" textWrap="pretty">
                  {block.description}
                </styled.p>
              </styled.div>
            </Card>
          ))}
        </styled.div>
      </styled.div>
    </Section>
  )
}
