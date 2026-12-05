import type { Files, TransformResult } from "@isbatak/zag-compiler/wasm"
import { Box } from "@isbatak/react-ui/box"
import { Button } from "@isbatak/react-ui/button"
import { Flex } from "@isbatak/react-ui/flex"
import { Grid } from "@isbatak/react-ui/grid"
import { Text } from "@isbatak/react-ui/text"
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react"

import { buildPreviewEntries, type Side } from "./preview-graph.ts"
import { blobUrls, installHost, type ConsoleListener } from "./preview-host.ts"
import { mountPreview, type MountedPreview } from "./preview-mount.tsx"
import { formatLogArgs, PreviewSession, type LogEntry, type SideCounts } from "./preview-session.ts"
import type { TransformReact } from "./react-compiler.ts"

let listener: ConsoleListener | null = null
let registry: Record<string, object> | null = null
const host = () => {
  registry ??= installHost(() => listener)
  return registry
}

interface PreviewPanelProps {
  files: Files
  component: string
  transform: TransformResult
  transformReact: TransformReact
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

interface SidePaneProps {
  title: string
  name: string | null
  counts: SideCounts
  log: LogEntry[]
  containerRef: RefObject<HTMLDivElement | null>
}

function SidePane({ title, name, counts, log, containerRef }: SidePaneProps) {
  return (
    <Flex direction="column" minH={{ base: "auto", lg: "0" }} flex="1">
      <Box position="relative" px="4" pt="3" pb="4" borderBottomWidth="1px" borderColor="border">
        <Flex align="center" gap="2" mb="3" pr="40">
          <Text fontWeight="semibold" textStyle="sm">
            {title}
          </Text>
          {name === null ? null : (
            <Text textStyle="xs" color="fg.muted" fontFamily="mono">
              {name === "default" ? "default export" : `<${name} />`}
            </Text>
          )}
        </Flex>
        <Box
          position="absolute"
          top="2"
          right="2"
          px="2"
          py="1"
          rounded="l2"
          bg="bg.muted"
          fontFamily="mono"
          textStyle="xs"
          aria-label={`${title} render counts`}
        >
          {plural(counts.renders, "render")} · {plural(counts.commits, "commit")}
        </Box>
        <Box
          ref={containerRef}
          minH="24"
          textStyle="sm"
          css={{
            "& button": {
              borderWidth: "1px",
              borderColor: "border",
              rounded: "l2",
              px: "2",
              py: "1",
              bg: "bg.panel",
              mr: "1",
            },
            "& button[data-selected], & button[data-state=open], & button[data-state=on]": { bg: "bg.emphasized" },
            "& [data-checkbox-control], & [data-switch-control]": {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minW: "5",
              h: "5",
              borderWidth: "1px",
              borderColor: "border.emphasized",
              rounded: "l2",
              mr: "2",
              verticalAlign: "middle",
            },
            "& [data-switch-control][data-state=checked]": { bg: "bg.emphasized", justifyContent: "flex-end" },
            "& [data-switch-thumb]": { w: "3", h: "3", mx: "0.5", rounded: "full", bg: "fg" },
            "& button:disabled": { opacity: "0.5" },
            "& input:not([type=checkbox])": {
              borderWidth: "1px",
              borderColor: "border",
              rounded: "l2",
              px: "2",
              py: "1",
            },
            "& [role=tabpanel], & [role=region]": { py: "2" },
            "& pre[data-preview-error]": {
              color: "fg.error",
              whiteSpace: "pre-wrap",
              fontFamily: "mono",
              textStyle: "xs",
            },
          }}
        />
      </Box>
      <Box
        as="ol"
        flex="1"
        minH="0"
        maxH={{ base: "48", lg: "none" }}
        overflow="auto"
        px="4"
        py="2"
        fontFamily="mono"
        textStyle="xs"
      >
        {log.length === 0 ? (
          <Text as="li" color="fg.subtle">
            Interact with the preview to log events and callbacks.
          </Text>
        ) : (
          log.map((entry) => (
            <Box as="li" key={entry.id} py="0.5" color={entry.kind === "event" ? "fg.muted" : "fg"}>
              {entry.kind === "event" ? `› ${entry.text}` : entry.text}
            </Box>
          ))
        )}
      </Box>
    </Flex>
  )
}

export function PreviewPanel({ files, component, transform, transformReact }: PreviewPanelProps) {
  const [session] = useState(() => new PreviewSession())
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot)
  const runtimeRef = useRef<HTMLDivElement>(null)
  const compiledRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [names, setNames] = useState<Record<Side, string | null>>({ runtime: null, compiled: null })
  const [generation, setGeneration] = useState(0)

  useEffect(() => {
    const runtimeHost = runtimeRef.current
    const compiledHost = compiledRef.current
    if (runtimeHost === null || compiledHost === null) return
    const containers = { runtime: document.createElement("div"), compiled: document.createElement("div") }
    runtimeHost.append(containers.runtime)
    compiledHost.append(containers.compiled)
    const urls = blobUrls(host())
    listener = (side, _method, args) => session.log(side, "callback", formatLogArgs(args))
    let cancelled = false
    let mounted: MountedPreview | null = null
    buildPreviewEntries({
      files,
      component,
      transform,
      transformReact,
      urls,
      nodeEnv: import.meta.env.PROD ? "production" : "development",
    })
      .then((entries) => mountPreview(entries, containers, session))
      .then(
        (preview) => {
          if (cancelled) {
            preview.unmount()
            return
          }
          mounted = preview
          setNames(preview.names)
          setError(null)
        },
        (reason: unknown) => {
          if (!cancelled) setError(String(reason))
        },
      )
      .finally(urls.revoke)
    return () => {
      cancelled = true
      queueMicrotask(() => {
        mounted?.unmount()
        containers.runtime.remove()
        containers.compiled.remove()
      })
    }
  }, [files, component, transform, transformReact, session, generation])

  return (
    <Flex direction="column" h="full" minH="0">
      <Flex align="center" gap="2" flexWrap="wrap" px="4" py="2" borderBottomWidth="1px" borderColor="border">
        <Text textStyle="xs" color="fg.muted" flex="1" minW="48">
          The same component on the Zag runtime and as compiled. Calls to console in the component show up in the log.
        </Text>
        <Button size="xs" variant="outline" onClick={() => session.clearLog()}>
          Clear log
        </Button>
        <Button size="xs" variant="outline" onClick={() => setGeneration((current) => current + 1)}>
          Remount
        </Button>
      </Flex>
      {error === null ? null : (
        <Text px="4" py="2" color="fg.error" fontFamily="mono" textStyle="xs" whiteSpace="pre-wrap">
          {error}
        </Text>
      )}
      <Grid
        flex="1"
        minH="0"
        gap="0"
        gridTemplateColumns={{ base: "minmax(0, 1fr)", lg: "minmax(0, 1fr) minmax(0, 1fr)" }}
        gridAutoRows={{ base: "auto", lg: "minmax(0, 1fr)" }}
        overflowY={{ base: "auto", lg: "hidden" }}
      >
        <Box
          minH={{ base: "auto", lg: "0" }}
          display="flex"
          flexDirection="column"
          borderRightWidth={{ base: "0", lg: "1px" }}
          borderColor="border"
        >
          <SidePane
            title="Runtime"
            name={names.runtime}
            counts={snapshot.counts.runtime}
            log={snapshot.logs.runtime}
            containerRef={runtimeRef}
          />
        </Box>
        <Box
          minH={{ base: "auto", lg: "0" }}
          display="flex"
          flexDirection="column"
          borderTopWidth={{ base: "1px", lg: "0" }}
          borderColor="border"
        >
          <SidePane
            title="Compiled"
            name={names.compiled}
            counts={snapshot.counts.compiled}
            log={snapshot.logs.compiled}
            containerRef={compiledRef}
          />
        </Box>
      </Grid>
    </Flex>
  )
}
