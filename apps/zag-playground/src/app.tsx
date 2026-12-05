import type { Diagnostic, Files, Passes } from "@isbatak/zag-compiler/wasm"
import { Box } from "@isbatak/react-ui/box"
import { Button } from "@isbatak/react-ui/button"
import { Flex } from "@isbatak/react-ui/flex"
import { Grid } from "@isbatak/react-ui/grid"
import { NativeSelect } from "@isbatak/react-ui/native-select"
import { Tabs } from "@isbatak/react-ui/tabs"
import { Text } from "@isbatak/react-ui/text"
import { useEffect, useMemo, useState } from "react"

import { CodeEditor } from "./code-editor.tsx"
import { allDiagnostics, compile, formatOutput, machinePathOf, passDumps, withMachine } from "./compile.ts"
import { loadCompiler } from "./load-compiler.ts"
import { PreviewPanel } from "./preview-panel.tsx"
import { isPresetName } from "./presets.ts"
import { formatReactCompiled, reactCompileModules, type TransformReact } from "./react-compiler.ts"
import { StatechartView } from "./statechart-view.tsx"
import { decodeState, encodeState, presetState, type PlaygroundState } from "./share.ts"

type Output = { passes: Passes; files: Files; component: string } | { error: string }

const initialState = (): PlaygroundState => decodeState(window.location.hash) ?? presetState("tabs")

const shareUrl = (state: PlaygroundState) =>
  `${window.location.origin}${window.location.pathname}#${encodeState(state)}`

const describe = (diagnostic: Diagnostic) => {
  const at = diagnostic.line === undefined ? "" : ` ${diagnostic.line}:${diagnostic.column ?? 0}`
  return `${diagnostic.severity}[${diagnostic.code}]${at} ${diagnostic.message}`
}

export function App() {
  const [state, setState] = useState(initialState)
  const [files, setFiles] = useState<Files | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [output, setOutput] = useState<Output | null>(null)
  const [copied, setCopied] = useState(false)
  const [outputTab, setOutputTab] = useState("statechart")
  const [passId, setPassId] = useState<string | null>(null)
  const [transformReact, setTransformReact] = useState<TransformReact | null>(null)
  const [reactLoadError, setReactLoadError] = useState<string | null>(null)

  useEffect(() => {
    loadCompiler().then(setFiles, (error: unknown) => setLoadError(String(error)))
    import("./load-react-compiler.ts")
      .then((module) => module.loadReactCompiler())
      .then(
        (loaded) => setTransformReact(() => loaded),
        (error: unknown) => setReactLoadError(String(error)),
      )
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => window.history.replaceState(null, "", shareUrl(state)), 300)
    return () => clearTimeout(timer)
  }, [state])

  useEffect(() => {
    const onHashChange = () => {
      const next = decodeState(window.location.hash)
      if (next !== null) setState(next)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  const machinePath = useMemo(
    () => (files === null ? undefined : machinePathOf(files, state.preset)),
    [files, state.preset],
  )
  const upstreamMachine = machinePath === undefined ? undefined : files?.[machinePath]

  useEffect(() => {
    if (files === null) return
    const timer = setTimeout(() => {
      const machine =
        machinePath === undefined || state.machine === null ? null : { path: machinePath, source: state.machine }
      try {
        setOutput({
          passes: compile(files, state.component, machine),
          files: withMachine(files, machine),
          component: state.component,
        })
      } catch (error) {
        setOutput({ error: String(error) })
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [files, machinePath, state.component, state.machine])

  const onMachineChange = (source: string) =>
    setState((current) => ({ ...current, machine: source === upstreamMachine ? null : source }))

  const copyLink = async () => {
    const url = shareUrl(state)
    window.history.replaceState(null, "", url)
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const passes = output !== null && "passes" in output ? output.passes : null
  const reactCompiled = useMemo(
    () => (passes === null || transformReact === null ? null : reactCompileModules(transformReact, passes.transform)),
    [passes, transformReact],
  )
  const diagnostics = [
    ...(passes === null ? [] : allDiagnostics(passes)),
    ...(reactCompiled ?? []).flatMap((module) => module.diagnostics),
  ]
  const dumps = passes === null ? [] : passDumps(passes)
  const selectedDump = dumps.find((dump) => dump.id === passId) ?? dumps[0]

  return (
    <Flex direction="column" h="100dvh" bg="bg" color="fg">
      <Flex
        as="header"
        align="center"
        gap="3"
        flexWrap="wrap"
        px="4"
        py="2"
        borderBottomWidth="1px"
        borderColor="border"
      >
        <Text fontWeight="semibold">Zag playground</Text>
        <NativeSelect.Root size="sm" w="44">
          <NativeSelect.Field
            aria-label="Machine preset"
            value={state.preset}
            onChange={(event) => {
              if (isPresetName(event.currentTarget.value)) setState(presetState(event.currentTarget.value))
            }}
          >
            <option value="tabs">Tabs</option>
            <option value="popover">Popover</option>
            <option value="tooltip">Tooltip</option>
            <option value="accordion">Accordion</option>
            <option value="checkbox">Checkbox</option>
            <option value="collapsible">Collapsible</option>
            <option value="combobox">Combobox</option>
            <option value="dialog">Dialog</option>
            <option value="menu">Menu</option>
            <option value="select">Select</option>
            <option value="switch">Switch</option>
            <option value="toggle-group">Toggle group</option>
          </NativeSelect.Field>
        </NativeSelect.Root>
        <Box flex="1" />
        <Button
          size="sm"
          variant="ghost"
          disabled={state.machine === null}
          onClick={() => setState((current) => ({ ...current, machine: null }))}
        >
          Reset machine
        </Button>
        <Button size="sm" variant="outline" onClick={() => setState(presetState(state.preset))}>
          Reset preset
        </Button>
        <Button size="sm" onClick={copyLink}>
          {copied ? "Link copied" : "Copy link"}
        </Button>
      </Flex>
      <Grid
        flex="1"
        minH="0"
        gridTemplateColumns={{ base: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 1fr)" }}
        gridTemplateRows={{ base: "minmax(0, 1fr) minmax(0, 1fr)", md: "minmax(0, 1fr)" }}
        gap="0"
      >
        <Tabs.Root
          defaultValue="component"
          size="sm"
          variant="line"
          display="flex"
          flexDirection="column"
          minH="0"
          borderRightWidth={{ base: "0", md: "1px" }}
          borderBottomWidth={{ base: "1px", md: "0" }}
          borderColor="border"
        >
          <Tabs.List px="4">
            <Tabs.Trigger value="component">Component</Tabs.Trigger>
            <Tabs.Trigger value="machine">Machine{state.machine === null ? "" : " (edited)"}</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="component" flex="1" minH="0" p="0">
            <CodeEditor
              label="Component source"
              value={state.component}
              onChange={(component) => setState((current) => ({ ...current, component }))}
            />
          </Tabs.Content>
          <Tabs.Content value="machine" flex="1" minH="0" p="0">
            {upstreamMachine === undefined ? (
              <Text p="4" color="fg.muted">
                {files === null ? "Loading compiler…" : `No machine found for ${state.preset}`}
              </Text>
            ) : (
              <CodeEditor label="Machine source" value={state.machine ?? upstreamMachine} onChange={onMachineChange} />
            )}
          </Tabs.Content>
        </Tabs.Root>
        <Tabs.Root
          value={outputTab}
          onValueChange={(details) => setOutputTab(details.value)}
          size="sm"
          variant="line"
          display="flex"
          flexDirection="column"
          minH="0"
        >
          <Tabs.List px="4" flexWrap="wrap">
            <Tabs.Trigger value="statechart">Statechart</Tabs.Trigger>
            <Tabs.Trigger value="js">JS</Tabs.Trigger>
            <Tabs.Trigger value="react-compiler">React Compiler</Tabs.Trigger>
            <Tabs.Trigger value="passes">Passes</Tabs.Trigger>
            <Tabs.Trigger value="preview">Preview</Tabs.Trigger>
            <Tabs.Trigger value="diagnostics">
              Diagnostics{diagnostics.length === 0 ? "" : ` (${diagnostics.length})`}
            </Tabs.Trigger>
          </Tabs.List>
          {loadError !== null ? (
            <Text p="4" color="fg.error">
              {loadError}
            </Text>
          ) : output === null ? (
            <Text p="4" color="fg.muted">
              Loading compiler…
            </Text>
          ) : "error" in output ? (
            <Text p="4" color="fg.error" fontFamily="mono" whiteSpace="pre-wrap">
              {output.error}
            </Text>
          ) : (
            <>
              <Tabs.Content value="statechart" flex="1" minH="0" p="0" overflow="auto">
                {output.passes.machines.length === 0 ? (
                  <Text p="4" color="fg.muted">
                    No direct @zag-js machine import in the component, so there is no Machine IR to show.
                  </Text>
                ) : (
                  output.passes.machines.map((machine) => <StatechartView key={machine.specifier} machine={machine} />)
                )}
              </Tabs.Content>
              <Tabs.Content value="js" flex="1" minH="0" p="0">
                <CodeEditor label="Generated code" value={formatOutput(output.passes)} />
              </Tabs.Content>
              <Tabs.Content value="react-compiler" flex="1" minH="0" p="0">
                {reactCompiled !== null ? (
                  <CodeEditor label="Generated code after React Compiler" value={formatReactCompiled(reactCompiled)} />
                ) : reactLoadError !== null ? (
                  <Text p="4" color="fg.error">
                    {reactLoadError}
                  </Text>
                ) : (
                  <Text p="4" color="fg.muted">
                    Loading React Compiler…
                  </Text>
                )}
              </Tabs.Content>
              <Tabs.Content value="passes" flex="1" minH="0" p="0" display="flex" flexDirection="column">
                <Box px="4" py="2" borderBottomWidth="1px" borderColor="border">
                  <NativeSelect.Root size="sm">
                    <NativeSelect.Field
                      aria-label="Pass"
                      value={selectedDump?.id ?? ""}
                      onChange={(event) => setPassId(event.currentTarget.value)}
                    >
                      {dumps.map((dump) => (
                        <option key={dump.id} value={dump.id}>
                          {dump.label}
                        </option>
                      ))}
                    </NativeSelect.Field>
                  </NativeSelect.Root>
                </Box>
                <Box flex="1" minH="0">
                  <CodeEditor label="Pass output" value={selectedDump?.code ?? ""} />
                </Box>
              </Tabs.Content>
              <Tabs.Content value="preview" flex="1" minH="0" p="0">
                {outputTab !== "preview" ? null : transformReact !== null ? (
                  <PreviewPanel
                    files={output.files}
                    component={output.component}
                    transform={output.passes.transform}
                    transformReact={transformReact}
                  />
                ) : reactLoadError !== null ? (
                  <Text p="4" color="fg.error">
                    {reactLoadError}
                  </Text>
                ) : (
                  <Text p="4" color="fg.muted">
                    Loading the JSX transform…
                  </Text>
                )}
              </Tabs.Content>
              <Tabs.Content value="diagnostics" flex="1" minH="0" p="0" overflow="auto">
                {diagnostics.length === 0 ? (
                  <Text p="4" color="fg.muted">
                    No diagnostics.
                  </Text>
                ) : (
                  <Box as="ul" px="4" py="2" fontFamily="mono" textStyle="xs">
                    {diagnostics.map((diagnostic, index) => (
                      <Box
                        as="li"
                        key={index}
                        py="1"
                        color={
                          diagnostic.severity === "info"
                            ? "fg.muted"
                            : diagnostic.severity === "warning"
                              ? "fg.warning"
                              : "fg.error"
                        }
                      >
                        {describe(diagnostic)}
                      </Box>
                    ))}
                  </Box>
                )}
              </Tabs.Content>
            </>
          )}
        </Tabs.Root>
      </Grid>
    </Flex>
  )
}
