"use client"

import { Portal } from "@ark-ui/react/portal"
import { Badge } from "@isbatak/react-ui/badge"
import { Beacon } from "@isbatak/react-ui/beacon"
import { Box } from "@isbatak/react-ui/box"
import { Button } from "@isbatak/react-ui/button"
import { Card } from "@isbatak/react-ui/card"
import { Checkmark } from "@isbatak/react-ui/checkmark"
import { Collapsible } from "@isbatak/react-ui/collapsible"
import { Command, useCommandCollection } from "@isbatak/react-ui/command"
import { DataList } from "@isbatak/react-ui/data-list"
import { Flex } from "@isbatak/react-ui/flex"
import { Grid } from "@isbatak/react-ui/grid"
import { StartIcon } from "@isbatak/react-ui/icon"
import { Input } from "@isbatak/react-ui/input"
import { InputGroup } from "@isbatak/react-ui/input-group"
import { createListCollection, Listbox } from "@isbatak/react-ui/listbox"
import { NativeSelect } from "@isbatak/react-ui/native-select"
import { SegmentGroup } from "@isbatak/react-ui/segment-group"
import { Slider } from "@isbatak/react-ui/slider"
import { HStack, Stack } from "@isbatak/react-ui/stack"
import { Stat } from "@isbatak/react-ui/stat"
import { Switch } from "@isbatak/react-ui/switch"
import { Text } from "@isbatak/react-ui/text"
import { Tooltip } from "@isbatak/react-ui/tooltip"
import { areaY, defineChart, lineY } from "@tanstack/charts"
import { Chart } from "@tanstack/charts/react"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { type CSSProperties, type ReactNode, useState } from "react"

import { Icon, type IconName } from "../ui/icon"
import { Section } from "./section"

/**
 * A bento of design-system parts composed as-is: no new recipes, no overrides beyond layout style props.
 */
export function ComponentShowcase() {
  return (
    <Section>
      <Grid
        gap="3"
        pb={{ base: "16", md: "24" }}
        gridTemplateColumns={{ base: "1fr", lg: "minmax(0, 2fr) minmax(0, 1fr)" }}
      >
        <ControlsPanel />
        <CommandPanel />
        <Grid
          gap="3"
          gridColumn={{ lg: "1 / -1" }}
          gridTemplateColumns={{ base: "1fr", md: "minmax(0, 1fr) minmax(0, 3fr)" }}
        >
          <RequestsPanel />
          <PipelinePanel />
        </Grid>
      </Grid>
    </Section>
  )
}

const stages = createListCollection({ items: ["design", "build", "ship"] })

function ControlsPanel() {
  const [deployed, setDeployed] = useState(false)

  return (
    <Card.Root variant="subtle">
      <Card.Body gap="6">
        <Flex gap="3" wrap="wrap" justify="space-between" align="center">
          <SegmentGroup.Root orientation="horizontal" defaultValue="build" aria-label="Stage">
            <SegmentGroup.Indicator />
            <SegmentGroup.Item value="design">
              <SegmentGroup.ItemText>Design</SegmentGroup.ItemText>
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
            <SegmentGroup.Item value="build">
              <SegmentGroup.ItemText>Build</SegmentGroup.ItemText>
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
            <SegmentGroup.Item value="ship">
              <SegmentGroup.ItemText>Ship</SegmentGroup.ItemText>
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
          </SegmentGroup.Root>

          <HStack gap="2">
            <Button variant="outline">
              <StartIcon asChild>
                <Icon name="file-text" />
              </StartIcon>
              Docs
            </Button>
            <Tooltip.Root closeOnClick={false} openDelay={150}>
              <Tooltip.Trigger asChild>
                <Button onClick={() => setDeployed(true)}>
                  <StartIcon asChild>
                    <Icon name={deployed ? "check" : "send"} />
                  </StartIcon>
                  Deploy
                </Button>
              </Tooltip.Trigger>
              <Portal>
                <Tooltip.Positioner>
                  <Tooltip.Content>
                    <Tooltip.Arrow>
                      <Tooltip.ArrowTip />
                    </Tooltip.Arrow>
                    {deployed ? "Deployed" : "Ship to production"}
                  </Tooltip.Content>
                </Tooltip.Positioner>
              </Portal>
            </Tooltip.Root>
          </HStack>
        </Flex>

        <InputGroup
          startElement={<Icon name="search" />}
          endAddon={
            <>
              <NativeSelect.Root variant="plain">
                <NativeSelect.Field aria-label="Status" defaultValue="all">
                  <option value="all">Status: All</option>
                  <option value="live">Status: Live</option>
                  <option value="paused">Status: Paused</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <NativeSelect.Root variant="plain" display={{ base: "none", sm: "block" }}>
                <NativeSelect.Field aria-label="Region" defaultValue="earth">
                  <option value="earth">Region: Earth</option>
                  <option value="moon">Region: Moon</option>
                  <option value="mars">Region: Mars</option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </>
          }
          endAddonProps={{ px: "0" }}
        >
          <Input placeholder="Search" aria-label="Search projects" />
        </InputGroup>

        <Grid gap="6" gridTemplateColumns={{ base: "1fr", sm: "repeat(2, minmax(0, 1fr))" }} alignItems="start">
          <Listbox.Root
            colorPalette="orange"
            collection={stages}
            selectionMode="multiple"
            defaultValue={["design", "build", "ship"]}
          >
            <Listbox.Label srOnly>Checklist</Listbox.Label>
            <Listbox.Content>
              <Listbox.Item item="design">
                <Listbox.ItemText>Design</Listbox.ItemText>
                <Listbox.ItemContext>{(item) => <Checkmark checked={item.selected} />}</Listbox.ItemContext>
              </Listbox.Item>
              <Listbox.Item item="build">
                <Listbox.ItemText>Build</Listbox.ItemText>
                <Listbox.ItemContext>{(item) => <Checkmark checked={item.selected} />}</Listbox.ItemContext>
              </Listbox.Item>
              <Listbox.Item item="ship">
                <Listbox.ItemText>Ship</Listbox.ItemText>
                <Listbox.ItemContext>{(item) => <Checkmark checked={item.selected} />}</Listbox.ItemContext>
              </Listbox.Item>
            </Listbox.Content>
          </Listbox.Root>

          <Stack gap="6">
            <Slider.Root variant="field" defaultValue={[72]} min={0} max={100}>
              <Slider.Label>Radius</Slider.Label>
              <Slider.ValueText />
              <Slider.Control>
                <Slider.Track>
                  <Slider.Range />
                </Slider.Track>
                <Slider.Thumbs />
                <Slider.Marks
                  marks={[
                    { value: 0, label: "0" },
                    { value: 100, label: "100" },
                  ]}
                />
              </Slider.Control>
            </Slider.Root>

            <Switch.Root colorPalette="orange" defaultChecked>
              <Switch.HiddenInput />
              <Switch.Control>
                <Switch.Thumb />
              </Switch.Control>
              <Switch.Label>Make it pop</Switch.Label>
            </Switch.Root>
          </Stack>
        </Grid>
      </Card.Body>
    </Card.Root>
  )
}

interface Resource extends Command.ItemData {
  label: string
  value: string
  group: string
  category: string
  icon: IconName
}

const resources: Resource[] = [
  { label: "Workers & Pages", value: "workers", group: "Recents", category: "Compute", icon: "code-braces" },
  { label: "R2", value: "r2", group: "Recents", category: "Storage", icon: "package" },
  { label: "D1", value: "d1", group: "Recents", category: "Databases", icon: "archive" },
  { label: "Access", value: "access", group: "Recents", category: "Zero Trust", icon: "lock" },
  { label: "AI Gateway", value: "ai-gateway", group: "Build", category: "AI", icon: "sparkles" },
  { label: "Domains", value: "domains", group: "Build", category: "DNS", icon: "link" },
  { label: "Queues", value: "queues", group: "Build", category: "Messaging", icon: "send" },
]

function CommandPanel() {
  const command = useCommandCollection({
    initialItems: resources,
    groupBy: (item) => item.group,
  })

  return (
    <Card.Root variant="subtle" position="relative" overflow="hidden" minH="80">
      <Box position="absolute" top="6" insetStart="6" w="calc(100% + {spacing.24})">
        <Command.Root command={command} borderWidth="1px" shadow="xs">
          <Command.Label srOnly>Search resources</Command.Label>
          <Command.Control>
            <Command.Indicator />
            <Command.Input placeholder="Search" />
          </Command.Control>
          <Command.List>
            {command.collection.group().map(([group, items]) => (
              <Command.ItemGroup key={group}>
                <Command.ItemGroupLabel>{group}</Command.ItemGroupLabel>
                {items.map((item) => (
                  <Command.Item item={item} key={item.value}>
                    <Icon name={item.icon} />
                    <Command.ItemText highlight flex="0 1 auto">
                      {item.label}
                    </Command.ItemText>
                    <Text textStyle="sm" color="fg.muted">
                      {item.category}
                    </Text>
                  </Command.Item>
                ))}
              </Command.ItemGroup>
            ))}
            <Command.Empty>No results found</Command.Empty>
          </Command.List>
        </Command.Root>
      </Box>
    </Card.Root>
  )
}

// Requests per 30 minutes over the last 24 hours: quiet, two blips, then a spike.
const requests = [
  60, 55, 70, 62, 58, 64, 72, 68, 75, 70, 66, 74, 80, 72, 69, 78, 82, 76, 71, 260, 84, 79, 73, 81, 77, 230, 90, 83, 78,
  86, 92, 88, 85, 95, 99, 104, 110, 640, 1500, 2350, 2980, 2700, 2100, 2650, 2250, 1300, 520, 160,
].map((value, index) => ({ index, value }))

const requestsChart = defineChart({
  marks: [
    areaY(requests, { x: "index", y: "value", fillOpacity: 0.12 }),
    lineY(requests, { x: "index", y: "value", strokeWidth: 1.5 }),
  ],
  scales: {
    x: { scale: scaleLinear, axis: false },
    y: {
      scale: scaleLinear,
      side: "right",
      grid: { strokeOpacity: 0.12 },
      axis: {
        line: false,
        ticks: { values: [0, 1000, 2000, 3000], format: (value) => (value === 0 ? "0" : `${value / 1000}k`) },
      },
    },
  },
})

function RequestsPanel() {
  return (
    <Card.Root variant="subtle">
      <Card.Body>
        <Card.Root>
          <Card.Body gap="4">
            <Stat.Root>
              <Stat.Label>Total requests</Stat.Label>
              <HStack>
                <Stat.ValueText>28.7k</Stat.ValueText>
                <Badge colorPalette="green" gap="0">
                  <Stat.UpIndicator />
                  81.0%
                </Badge>
              </HStack>
            </Stat.Root>
            <Box colorPalette="orange" color="fg.muted" textStyle="xs">
              <Chart
                definition={requestsChart}
                height={96}
                ariaLabel="Requests over the last 24 hours"
                style={{ "--ts-chart-1": "var(--colors-color-palette-solid)" } as CSSProperties}
              />
            </Box>
          </Card.Body>
        </Card.Root>
      </Card.Body>
    </Card.Root>
  )
}

function PipelinePanel() {
  return (
    <Card.Root variant="subtle">
      <Card.Body>
        <Flex
          direction={{ base: "column", md: "row" }}
          align={{ base: "stretch", md: "flex-start" }}
          gap={{ base: "3", md: "0" }}
        >
          <Stack gap="3" flex="1" minW="0">
            <NodeCollapsible label="Domains" count={1} emphasized>
              <Text textStyle="sm" color="fg.muted">
                one-pixel-off.dev
              </Text>
            </NodeCollapsible>
            <NodeCollapsible label="Triggers" count={0}>
              <Text textStyle="sm" color="fg.muted">
                No cron or queue triggers
              </Text>
            </NodeCollapsible>
          </Stack>

          <Connector />

          <Card.Root size="sm" flex="1.3" minW="0">
            <Card.Header>
              <HStack justify="space-between">
                <HStack gap="2">
                  <Icon name="code-brackets" />
                  <Card.Title>one-pixel-off</Card.Title>
                </HStack>
                <Beacon colorPalette="orange" size="sm" />
              </HStack>
            </Card.Header>
            <Card.Body>
              <Text textStyle="sm" color="fg.muted" mb="2">
                Observability
              </Text>
              <DataList.Root orientation="horizontal" size="sm">
                <DataList.Item>
                  <DataList.ItemLabel>Workers Logs</DataList.ItemLabel>
                  <DataList.ItemValue>
                    <Badge variant="outline">Enabled</Badge>
                  </DataList.ItemValue>
                </DataList.Item>
                <DataList.Item>
                  <DataList.ItemLabel>Workers Traces</DataList.ItemLabel>
                  <DataList.ItemValue>
                    <Badge variant="outline">Disabled</Badge>
                  </DataList.ItemValue>
                </DataList.Item>
              </DataList.Root>
            </Card.Body>
          </Card.Root>

          <Connector />

          <Box flex="1" minW="0">
            <NodeCollapsible label="Bindings" count={0} defaultOpen>
              <Button variant="ghost" size="sm" w="full" justifyContent="space-between">
                Add a binding
                <Icon name="plus" />
              </Button>
            </NodeCollapsible>
          </Box>
        </Flex>
      </Card.Body>
    </Card.Root>
  )
}

function NodeCollapsible({
  label,
  count,
  emphasized,
  defaultOpen,
  children,
}: {
  label: string
  count: number
  emphasized?: boolean
  defaultOpen?: boolean
  children: ReactNode
}) {
  return (
    <Card.Root size="sm">
      <Collapsible.Root defaultOpen={defaultOpen}>
        <Collapsible.Trigger asChild>
          <Button variant="ghost" w="full" justifyContent="space-between">
            <HStack gap="2">
              {label}
              <Badge colorPalette="gray" variant={emphasized ? "solid" : "subtle"}>
                {count}
              </Badge>
            </HStack>
            <Collapsible.Indicator />
          </Button>
        </Collapsible.Trigger>
        <Collapsible.Content>
          <Box px="3" pb="3" pt="1">
            {children}
          </Box>
        </Collapsible.Content>
      </Collapsible.Root>
    </Card.Root>
  )
}

/** Arrow between pipeline nodes; hidden when the nodes stack. */
function Connector() {
  return (
    <HStack aria-hidden gap="0" mt="5" w="10" flexShrink="0" color="fg.subtle" display={{ base: "none", md: "flex" }}>
      <Box flex="1" h="1px" bg="border.emphasized" />
      <Icon name="chevron-right" />
    </HStack>
  )
}
