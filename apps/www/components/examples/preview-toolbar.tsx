"use client"

import { Portal } from "@isbatak/react-ui/portal"
import { Button, type ButtonProps } from "@isbatak/react-ui/button"
import { createListCollection, Select } from "@isbatak/react-ui/select"
import { useTheme } from "next-themes"
import { styled } from "styled-system/jsx"

import { useApi } from "../docs/api"
import { type FrameworkId, useFramework } from "../docs/framework"
import { type ApiId, supportsApi } from "../docs/variant"
import { Icon, type IconName } from "../ui/icon"

const react = { label: "React", value: "react" }
const vue = { label: "Vue", value: "vue" }
const svelte = { label: "Svelte", value: "svelte" }
const solid = { label: "Solid", value: "solid" }
const preact = { label: "Preact", value: "preact" }
const lit = { label: "Lit", value: "lit" }
const vanilla = { label: "Vanilla JS", value: "vanilla" }

const createFrameworks = (api: ApiId) =>
  createListCollection({
    items: [react, vue, svelte, solid, preact, lit, vanilla],
    isItemDisabled: (item) => !supportsApi(item.value as FrameworkId, api),
  })

const frameworkIcons: Record<FrameworkId, IconName> = {
  react: "brand-react",
  vue: "brand-vue",
  svelte: "brand-svelte",
  solid: "brand-solidjs",
  preact: "brand-preact",
  lit: "brand-lit",
  vanilla: "brand-javascript",
}

function ToolbarButton(props: ButtonProps) {
  return <Button variant="subtle" size="sm" px="0" aspectRatio="square" {...props} />
}

function FrameworkSelect() {
  const { framework, setFramework } = useFramework()
  const { api } = useApi()
  const frameworks = createFrameworks(api)

  return (
    <Select.Root
      collection={frameworks}
      value={[framework]}
      onValueChange={(details) => details.value[0] && setFramework(details.value[0] as FrameworkId)}
      positioning={{ placement: "bottom-start" }}
      size="sm"
      width="auto"
    >
      <Select.Trigger asChild>
        <ToolbarButton data-framework-picker="" aria-label={`Framework: ${frameworks.stringify(framework)}`}>
          <Icon size="md" name={frameworkIcons[framework]} />
        </ToolbarButton>
      </Select.Trigger>
      <Portal>
        <Select.Positioner>
          <Select.Content minW="44">
            <Select.List>
              <Select.Item item={react}>
                <Icon size="sm" name="brand-react" />
                <Select.ItemText flex="1">React</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
              <Select.Item item={vue}>
                <Icon size="sm" name="brand-vue" />
                <Select.ItemText flex="1">Vue</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
              <Select.Item item={svelte}>
                <Icon size="sm" name="brand-svelte" />
                <Select.ItemText flex="1">Svelte</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
              <Select.Item item={solid}>
                <Icon size="sm" name="brand-solidjs" />
                <Select.ItemText flex="1">Solid</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
              <Select.Item item={preact}>
                <Icon size="sm" name="brand-preact" />
                <Select.ItemText flex="1">Preact</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
              <Select.Item item={lit}>
                <Icon size="sm" name="brand-lit" />
                <Select.ItemText flex="1">Lit</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
              <Select.Item item={vanilla}>
                <Icon size="sm" name="brand-javascript" />
                <Select.ItemText flex="1">Vanilla JS</Select.ItemText>
                <Select.ItemIndicator>
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
            </Select.List>
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  )
}

export interface PreviewToolbarProps {
  fullscreen: boolean
  onFullscreenChange: (fullscreen: boolean) => void
  showSource: boolean
  onShowSourceChange: (showSource: boolean) => void
  onReset: () => void
}

export function PreviewToolbar({
  fullscreen,
  onFullscreenChange,
  showSource,
  onShowSourceChange,
  onReset,
}: PreviewToolbarProps) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <styled.div
      role="toolbar"
      aria-label="Preview"
      display="flex"
      gap="1.5"
      p="1.5"
      borderRadius="l3"
      borderWidth="1px"
      bg="bg/80"
      backdropFilter="blur(8px)"
    >
      <FrameworkSelect />
      <ToolbarButton
        aria-label={showSource ? "Show preview" : "Show source"}
        aria-pressed={showSource}
        onClick={() => onShowSourceChange(!showSource)}
      >
        <Icon size="md" name={showSource ? "components" : "code-brackets"} />
      </ToolbarButton>
      <ToolbarButton aria-label="Reset preview" onClick={onReset}>
        <Icon size="md" name="refresh" />
      </ToolbarButton>
      <ToolbarButton
        aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
        aria-pressed={fullscreen}
        onClick={() => onFullscreenChange(!fullscreen)}
      >
        <Icon size="md" name={fullscreen ? "collapse" : "expand"} />
      </ToolbarButton>
      <ToolbarButton
        aria-label="Toggle color mode"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <Icon
          size="md"
          name="contrast"
          transitionProperty="rotate"
          transitionDuration="moderate"
          transitionTimingFunction="ease-in-smooth"
          _dark={{ rotate: "180deg" }}
        />
      </ToolbarButton>
    </styled.div>
  )
}
