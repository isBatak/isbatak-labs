import { javascript } from "@codemirror/lang-javascript"
import { EditorState } from "@codemirror/state"
import { EditorView } from "@codemirror/view"
import { Box } from "@isbatak/react-ui/box"
import { basicSetup } from "codemirror"
import { useEffect, useRef } from "react"

const theme = EditorView.theme({
  "&": { height: "100%", fontSize: "13px", backgroundColor: "transparent", color: "var(--colors-fg)" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--fonts-mono)" },
  ".cm-gutters": { backgroundColor: "transparent", borderRight: "none", color: "var(--colors-fg-subtle)" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--colors-bg-muted)" },
  ".cm-cursor": { borderLeftColor: "var(--colors-fg)" },
})

export interface CodeEditorProps {
  label: string
  value: string
  onChange?: (value: string) => void
}

export function CodeEditor({ label, value, onChange }: CodeEditorProps) {
  const parent = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const latestValue = useRef(value)
  const readOnly = onChange === undefined

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (parent.current === null) return
    const editor = new EditorView({
      parent: parent.current,
      state: EditorState.create({
        doc: latestValue.current,
        extensions: [
          basicSetup,
          javascript({ jsx: true, typescript: true }),
          theme,
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current?.(update.state.doc.toString())
          }),
        ],
      }),
    })
    view.current = editor
    return () => {
      editor.destroy()
      view.current = null
    }
  }, [label, readOnly])

  useEffect(() => {
    latestValue.current = value
    const editor = view.current
    if (editor === null) return
    const current = editor.state.doc.toString()
    if (current !== value) editor.dispatch({ changes: { from: 0, to: current.length, insert: value } })
  }, [value])

  return <Box ref={parent} h="full" minH="0" overflow="hidden" />
}
