"use client"

import { SegmentGroup } from "@isbatak/react-ui/segment-group"
import { Tabs } from "@isbatak/react-ui/tabs"
import { useState } from "react"
import { css } from "styled-system/css"
import { Box, Flex, Stack, styled } from "styled-system/jsx"

import { Caliper } from "../ui/caliper"
import { Icon } from "../ui/icon"

const phoneScale = css({ "--caliper-scale": { base: "1.5", sm: "2" } })

const Card = styled("div", {
  base: {
    w: "40",
    h: "24",
    bg: "bg",
    rounded: "2xl",
    borderWidth: "1px",
    borderColor: "border.emphasized",
  },
})

export function CaliperRadiusDemo() {
  return (
    <Caliper.Figure caption="A 160 × 96 card with a 16px radius. Each mark sits on the center of its corner's curve; angle points it at the corner.">
      <Caliper.Frame magnify="fit" className={phoneScale}>
        <Caliper.Subject>
          <Card />
        </Caliper.Subject>
        <Caliper.Radius colorPalette="blue" center={{ x: 16, y: 16 }} radius={16} angle={225}>
          <Caliper.RadiusLabel>16</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius colorPalette="pink" center={{ x: 144, y: 16 }} radius={16} angle={315}>
          <Caliper.RadiusLabel>16</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius colorPalette="yellow" center={{ x: 144, y: 80 }} radius={16} angle={45}>
          <Caliper.RadiusLabel>16</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius center={{ x: 16, y: 80 }} radius={16} angle={135}>
          <Caliper.RadiusLabel>16</Caliper.RadiusLabel>
        </Caliper.Radius>
      </Caliper.Frame>
    </Caliper.Figure>
  )
}

const inset = 13
const radius = 14
const tabHeight = 40
const panelTop = inset + tabHeight - 1
const firstTabStart = inset + 48
const tabWidth = 112

export function CaliperFolderTabsDemo() {
  const [value, setValue] = useState<string | null>("trip")
  const tabStart = firstTabStart + (value === "notes" ? 0 : tabWidth)

  return (
    <Caliper.Figure caption="Folder tabs at one 14px radius: the panel's corner, the curve where the selected tab meets the panel, and the tab's own corner. Pick the other tab and the marks follow it.">
      <Caliper.Frame magnify={2}>
        <Caliper.Subject>
          <Box w="96" p="3" bg="bg" rounded="3xl" borderWidth="1px" borderColor="border">
            <Tabs.Root
              variant="folder"
              value={value}
              onValueChange={(details) => setValue(details.value)}
              css={{ "--segment-radius": "14px" }}
            >
              <Tabs.List>
                <styled.button
                  type="button"
                  aria-label="Toggle sidebar"
                  display="inline-flex"
                  alignItems="center"
                  justifyContent="center"
                  boxSize="10"
                  me="2"
                  rounded="xl"
                  bg="bg.muted"
                  color="fg.muted"
                >
                  <Flex w="4" h="4" borderWidth="1.5px" borderColor="currentColor" rounded="sm">
                    <Box w="1.5" h="full" borderEndWidth="1.5px" borderColor="currentColor" />
                  </Flex>
                </styled.button>
                <Tabs.Trigger value="notes" w="28">
                  <Icon name="file-text" color="yellow.solid" />
                  Notes
                </Tabs.Trigger>
                <Tabs.Trigger value="trip" w="28">
                  <Icon name="map-pin" color="pink.solid" />
                  Trip
                </Tabs.Trigger>
                <Tabs.Indicator />
              </Tabs.List>
              <Tabs.Content value="notes">
                <Stack gap="3">
                  <Box h="6" w="3/4" rounded="lg" bg="bg.emphasized" />
                  <Box h="6" rounded="lg" bg="bg.emphasized" />
                  <Box h="6" w="1/2" rounded="lg" bg="bg.emphasized" />
                </Stack>
              </Tabs.Content>
              <Tabs.Content value="trip">
                <Stack gap="3">
                  <Box h="6" rounded="lg" bg="bg.emphasized" />
                  <Box h="6" w="2/3" rounded="lg" bg="bg.emphasized" />
                  <Box h="6" w="5/6" rounded="lg" bg="bg.emphasized" />
                </Stack>
              </Tabs.Content>
            </Tabs.Root>
          </Box>
        </Caliper.Subject>
        <Caliper.Radius colorPalette="blue" center={{ x: inset + radius, y: panelTop + radius }} radius={radius}>
          <Caliper.RadiusLabel>{radius}</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius
          colorPalette="pink"
          center={{ x: tabStart - radius, y: inset + tabHeight - radius }}
          radius={radius}
          angle={45}
        >
          <Caliper.RadiusLabel>{radius}</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius colorPalette="yellow" center={{ x: tabStart + radius, y: inset + radius }} radius={radius}>
          <Caliper.RadiusLabel>{radius}</Caliper.RadiusLabel>
        </Caliper.Radius>
      </Caliper.Frame>
    </Caliper.Figure>
  )
}

const trackPadding = 4
const trackRadius = 12
const thumbRadius = 8
const thumbHeight = 32
const itemWidth = 80
const itemGap = 2

export function CaliperSegmentDemo() {
  const [value, setValue] = useState("week")
  const index = value === "day" ? 0 : value === "week" ? 1 : 2
  const thumbStart = trackPadding + index * (itemWidth + itemGap)
  const thumbEnd = thumbStart + itemWidth

  return (
    <Caliper.Figure caption="A segmented control with concentric corners: the thumb's 8px radius plus the 4px padding gives the track's 12px. Pick another segment and the thumb's marks follow it.">
      <Caliper.Frame magnify="fit" className={phoneScale}>
        <Caliper.Subject>
          <SegmentGroup.Root
            orientation="horizontal"
            value={value}
            onValueChange={(details) => setValue(details.value ?? "week")}
            aria-label="Range"
          >
            <SegmentGroup.Indicator />
            <SegmentGroup.Item value="day" w="20">
              <SegmentGroup.ItemText>Day</SegmentGroup.ItemText>
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
            <SegmentGroup.Item value="week" w="20">
              <SegmentGroup.ItemText>Week</SegmentGroup.ItemText>
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
            <SegmentGroup.Item value="month" w="20">
              <SegmentGroup.ItemText>Month</SegmentGroup.ItemText>
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
          </SegmentGroup.Root>
        </Caliper.Subject>
        <Caliper.Radius colorPalette="blue" center={{ x: trackRadius, y: trackRadius }} radius={trackRadius}>
          <Caliper.RadiusLabel>{trackRadius}</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius
          colorPalette="pink"
          transitionDuration="fast"
          transitionTimingFunction="ease"
          center={{ x: thumbStart + thumbRadius, y: trackPadding + thumbHeight - thumbRadius }}
          radius={thumbRadius}
          angle={135}
        >
          <Caliper.RadiusLabel>{thumbRadius}</Caliper.RadiusLabel>
        </Caliper.Radius>
        <Caliper.Radius
          colorPalette="yellow"
          transitionDuration="fast"
          transitionTimingFunction="ease"
          center={{ x: thumbEnd - thumbRadius, y: trackPadding + thumbRadius }}
          radius={thumbRadius}
          angle={315}
        >
          <Caliper.RadiusLabel>{thumbRadius}</Caliper.RadiusLabel>
        </Caliper.Radius>
      </Caliper.Frame>
    </Caliper.Figure>
  )
}
