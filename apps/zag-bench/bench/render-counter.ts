export interface RenderCounter {
  renders: number
}

export function installRenderCounter() {
  const componentTags = new Set([0, 1, 11, 15])
  const performedWork = 1
  const counter: RenderCounter = { renders: 0 }
  interface Fiber {
    tag: number
    flags: number
    alternate: Fiber | null
    child: Fiber | null
    sibling: Fiber | null
  }
  const countFiber = (fiber: Fiber) => {
    const mounted = fiber.alternate === null
    if (componentTags.has(fiber.tag) && (mounted || (fiber.flags & performedWork) === performedWork)) {
      counter.renders++
    }
    const childrenReused = !mounted && fiber.child === fiber.alternate?.child
    if (!childrenReused) {
      for (let child = fiber.child; child !== null; child = child.sibling) countFiber(child)
    }
  }
  Object.assign(window, {
    zagBenchRenderCounter: counter,
    __REACT_DEVTOOLS_GLOBAL_HOOK__: {
      supportsFiber: true,
      renderers: new Map(),
      inject: () => 1,
      checkDCE: () => {},
      onScheduleFiberRoot: () => {},
      onCommitFiberUnmount: () => {},
      onPostCommitFiberRoot: () => {},
      onCommitFiberRoot: (_rendererId: number, root: { current: Fiber }) => countFiber(root.current),
    },
  })
}
