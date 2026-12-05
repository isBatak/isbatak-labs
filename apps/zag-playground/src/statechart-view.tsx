import type { MachinePasses } from "@isbatak/zag-compiler/wasm"
import { Box } from "@isbatak/react-ui/box"
import { Flex } from "@isbatak/react-ui/flex"
import { Stack } from "@isbatak/react-ui/stack"
import { Text } from "@isbatak/react-ui/text"

import { edgeLabel, layoutStatechart, transitionText } from "./statechart.ts"

export function StatechartView({ machine }: { machine: MachinePasses }) {
  const chart = machine.statechart
  if (chart === undefined) {
    return (
      <Text p="4" color="fg.muted">
        No Machine IR for {machine.specifier}; see Diagnostics.
      </Text>
    )
  }
  const layout = layoutStatechart(chart)
  const rootTransitions = chart.transitions.filter((transition) => transition.source === undefined)
  return (
    <Stack gap="4" p="4">
      <Flex align="baseline" gap="2" flexWrap="wrap">
        <Text fontWeight="semibold">{machine.package ?? machine.specifier}</Text>
        <Text textStyle="xs" color="fg.muted" fontFamily="mono">
          {machine.version ?? ""} · initial {chart.initial ?? "dynamic"}
        </Text>
      </Flex>
      <Box overflowX="auto" borderWidth="1px" borderColor="border" rounded="l2" bg="bg.subtle">
        <svg
          role="img"
          aria-label={`Statechart of ${machine.specifier}`}
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          style={{ display: "block", fontFamily: "var(--fonts-mono)", fontSize: 12 }}
        >
          <defs>
            <marker id="zag-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--colors-fg-muted)" />
            </marker>
          </defs>
          {layout.edges.map((edge) => (
            <g key={`${edge.source}->${edge.target}`} data-edge={`${edge.source}->${edge.target}`}>
              <title>{`${edge.source} → ${edge.target}: ${edge.events.join(", ")}`}</title>
              <path d={edge.path} fill="none" stroke="var(--colors-fg-subtle)" markerEnd="url(#zag-arrow)" />
              <text
                x={edge.labelX}
                y={edge.labelY}
                textAnchor={edge.anchor ?? "middle"}
                fill="var(--colors-fg-muted)"
                stroke="var(--colors-bg-subtle)"
                strokeWidth={4}
                paintOrder="stroke"
              >
                {edgeLabel(edge.events)}
              </text>
            </g>
          ))}
          {layout.nodes.map((node) => (
            <g key={node.name} data-state={node.name}>
              {node.initial ? (
                <>
                  <circle cx={node.x - 22} cy={node.y + node.height / 2} r={4} fill="var(--colors-fg)" />
                  <path
                    d={`M ${node.x - 18} ${node.y + node.height / 2} L ${node.x} ${node.y + node.height / 2}`}
                    stroke="var(--colors-fg)"
                    markerEnd="url(#zag-arrow)"
                  />
                </>
              ) : null}
              <rect
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
                rx={8}
                fill="var(--colors-bg-panel)"
                stroke={node.initial ? "var(--colors-fg)" : "var(--colors-border-emphasized)"}
              />
              <text
                x={node.x + node.width / 2}
                y={node.y + node.height / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--colors-fg)"
              >
                {node.name}
              </text>
            </g>
          ))}
        </svg>
      </Box>
      <Stack gap="3" fontFamily="mono" textStyle="xs">
        {chart.bindables.length > 0 ? (
          <Box>
            <Text fontWeight="semibold">Bindables</Text>
            {chart.bindables.map((bindable) => (
              <Text key={bindable.key} color="fg.muted">
                {bindable.key}
                {bindable.controlledBy === undefined ? "" : ` · controlled by prop "${bindable.controlledBy}"`}
                {bindable.onChange ? " · onChange" : ""}
              </Text>
            ))}
          </Box>
        ) : null}
        <Box>
          <Text fontWeight="semibold">Machine</Text>
          {chart.entry === undefined ? null : <Text color="fg.muted">entry {chart.entry}</Text>}
          {chart.exit === undefined ? null : <Text color="fg.muted">exit {chart.exit}</Text>}
          {chart.effects.length === 0 ? null : <Text color="fg.muted">effects [{chart.effects.join(", ")}]</Text>}
          {rootTransitions.map((transition, index) => (
            <Text key={index} color="fg.muted">
              {transitionText(transition)}
            </Text>
          ))}
        </Box>
        {chart.states.map((state) => (
          <Box key={state.name}>
            <Text fontWeight="semibold">
              {state.name}
              {state.initial === undefined ? "" : ` (initial ${state.initial})`}
              {state.tags.length === 0 ? "" : ` · tags [${state.tags.join(", ")}]`}
            </Text>
            {state.entry === undefined ? null : <Text color="fg.muted">entry {state.entry}</Text>}
            {state.exit === undefined ? null : <Text color="fg.muted">exit {state.exit}</Text>}
            {state.effects.length === 0 ? null : <Text color="fg.muted">effects [{state.effects.join(", ")}]</Text>}
            {chart.transitions
              .filter((transition) => transition.source === state.name)
              .map((transition, index) => (
                <Text key={index} color="fg.muted">
                  {transitionText(transition)}
                </Text>
              ))}
          </Box>
        ))}
      </Stack>
    </Stack>
  )
}
