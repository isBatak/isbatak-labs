import { Button } from "@isbatak/react-ui/button"
import { Dialog } from "@isbatak/react-ui/dialog"
import { Portal } from "@isbatak/react-ui/portal"
import { useState } from "react"
import { styled } from "styled-system/jsx"
import { designSystem } from "virtual:panda-studio/project"

import { toPresetSource } from "../lib/export"
import { studioCss, withPresetTokens } from "../lib/presets"
import { codeBlock } from "./inspector"
import { Muted, Toggle, ToggleItem } from "./ui"
import type { Studio } from "./use-studio"

type Format = "preset" | "css" | "json"

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function GetCodeDialog(props: { studio: Studio }) {
  const { doc, themeName } = props.studio.state
  const [format, setFormat] = useState<Format>("preset")
  const [copied, setCopied] = useState(false)

  const code =
    format === "preset"
      ? toPresetSource(withPresetTokens(doc), themeName)
      : format === "css"
        ? studioCss(doc) || "/* No edits yet */\n"
        : `${JSON.stringify(doc, null, 2)}\n`
  const filename =
    format === "preset" ? `${themeName}.preset.ts` : format === "css" ? `${themeName}.css` : `${themeName}.json`

  return (
    <Dialog.Root contentSize="lg">
      <Dialog.Trigger asChild>
        <Button size="xs">Get code</Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header flexDirection="column" alignItems="flex-start" gap="1">
              <Dialog.Title>Get code</Dialog.Title>
              <Dialog.Description>Take this theme into the design system or any Panda project.</Dialog.Description>
            </Dialog.Header>
            <Dialog.Body display="flex" flexDirection="column" gap="3" pb="6">
              <Toggle aria-label="Format" value={format} onChange={setFormat}>
                <ToggleItem value="preset">Panda preset</ToggleItem>
                <ToggleItem value="css">CSS</ToggleItem>
                <ToggleItem value="json">Studio JSON</ToggleItem>
              </Toggle>
              {format === "preset" && (
                <Muted>
                  Deep-merges into {designSystem} through <code>theme.extend</code>. Add it to <code>presets</code> in
                  the design system's or an app's Panda config.
                </Muted>
              )}
              {format === "css" && (
                <Muted>
                  Plain CSS layered like Panda's output. Load it after the Panda stylesheet to apply the theme.
                </Muted>
              )}
              {format === "json" && <Muted>The raw studio document, to share or keep.</Muted>}
              <pre className={codeBlock} style={{ maxHeight: "24rem" }}>
                {code}
              </pre>
              <styled.div display="flex" gap="2" justifyContent="flex-end">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => download(filename, code, format === "json" ? "application/json" : "text/plain")}
                >
                  Download
                </Button>
                <Button
                  size="xs"
                  onClick={async () => {
                    await navigator.clipboard.writeText(code)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1500)
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </Button>
              </styled.div>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
