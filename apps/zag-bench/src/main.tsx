import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { App, eventCounts } from "./app.tsx"

document.documentElement.dataset.variant = __VARIANT__
Object.assign(window, { zagBench: { eventCounts } })

const root = document.getElementById("root")
if (!root) throw new Error("zag-bench has no #root element")

createRoot(root).render(
  <StrictMode>
    <App search={window.location.search} />
  </StrictMode>,
)
