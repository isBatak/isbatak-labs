import { Button } from "@isbatak/solid-ui/button"
import { Dialog } from "@isbatak/solid-ui/dialog"
import { input } from "@isbatak/panda-ds/recipes"
import { Portal } from "@solidjs/web"

export function DialogInitialFocusDemo() {
  let inputEl: HTMLInputElement | undefined

  return (
    <Dialog.Root initialFocusEl={() => inputEl ?? null}>
      <Dialog.Trigger
        asChild={(props) => (
          <Button {...props()} variant="outline">
            Rename file
          </Button>
        )}
      />
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Rename file</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <input ref={(el) => (inputEl = el)} class={input()} value="report-final.pdf" aria-label="File name" />
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger
                asChild={(props) => (
                  <Button {...props()} variant="outline">
                    Cancel
                  </Button>
                )}
              />
              <Button>Rename</Button>
            </Dialog.Footer>
            <Dialog.CloseTrigger />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
