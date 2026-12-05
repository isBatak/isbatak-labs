import { Component, Profiler, type ReactNode } from "react"
import { createRoot, type Root } from "react-dom/client"

import { pickComponent, sides, type Side } from "./preview-graph.ts"
import { describeTarget, type PreviewSession } from "./preview-session.ts"

type Load = (url: string) => Promise<Record<string, unknown>>

interface BoundaryProps {
  children: ReactNode
}

class Boundary extends Component<BoundaryProps, { error: unknown }> {
  override state: { error: unknown } = { error: null }

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  override render() {
    if (this.state.error === null) return this.props.children
    return <pre data-preview-error="">{String(this.state.error)}</pre>
  }
}

type FunctionComponent = (props: object) => ReactNode

const isClass = (value: unknown) =>
  typeof value === "function" &&
  Boolean((value.prototype as { isReactComponent?: unknown } | undefined)?.isReactComponent)

interface SideProps {
  side: Side
  session: PreviewSession
  component: unknown
}

function Counted({ side, session, component }: SideProps) {
  session.count(side, "renders")
  return (component as FunctionComponent)({})
}

function SidePreview({ side, session, component }: SideProps) {
  const ComponentType = component as FunctionComponent
  return (
    <Profiler id={side} onRender={() => session.count(side, "commits")}>
      <div
        style={{ display: "contents" }}
        onClickCapture={(event) => session.log(side, "event", `click ${describeTarget(event.target)}`)}
        onKeyDownCapture={(event) =>
          session.log(side, "event", `keydown ${event.key} on ${describeTarget(event.target)}`)
        }
        onFocusCapture={(event) => session.log(side, "event", `focus ${describeTarget(event.target)}`)}
      >
        <Boundary>
          {isClass(component) ? <ComponentType /> : <Counted side={side} session={session} component={component} />}
        </Boundary>
      </div>
    </Profiler>
  )
}

export interface MountedPreview {
  names: Record<Side, string | null>
  unmount: () => void
}

export async function mountPreview(
  entries: Record<Side, string>,
  containers: Record<Side, HTMLElement>,
  session: PreviewSession,
  load: Load = (url) => import(/* @vite-ignore */ url),
): Promise<MountedPreview> {
  const roots: Root[] = []
  const names: Record<Side, string | null> = { runtime: null, compiled: null }
  const loaded = await Promise.all(
    sides.map((side) => load(entries[side]).then(pickComponent, (error: unknown) => ({ error }))),
  )
  session.reset()
  sides.forEach((side, index) => {
    const root = createRoot(containers[side], { identifierPrefix: `${side}-` })
    roots.push(root)
    const result = loaded[index]
    if (result === null || result === undefined) {
      root.render(<pre data-preview-error="">The module exports no component.</pre>)
    } else if ("error" in result) {
      root.render(<pre data-preview-error="">{String(result.error)}</pre>)
    } else {
      names[side] = result.name
      root.render(<SidePreview side={side} session={session} component={result.component} />)
    }
  })
  return {
    names,
    unmount: () => {
      for (const root of roots) root.unmount()
    },
  }
}
