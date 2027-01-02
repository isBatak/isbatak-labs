"use client"

import { Avatar } from "@isbatak/react-ui/avatar"
import { Button } from "@isbatak/react-ui/button"
import { Dialog } from "@isbatak/react-ui/dialog"
import { Menu } from "@isbatak/react-ui/menu"
import { Portal } from "@isbatak/react-ui/portal"
import { useState } from "react"
import { styled } from "styled-system/jsx"

import { authClient } from "./auth-client"
import { logIn } from "./login"

function DeleteAccountDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [status, setStatus] = useState<"idle" | "pending" | "failed">("idle")

  const deleteAccount = async () => {
    setStatus("pending")
    const { error } = await authClient.deleteUser()
    if (error) setStatus("failed")
    else window.location.reload()
  }

  return (
    <Dialog.Root role="alertdialog" open={open} onOpenChange={(details) => onOpenChange(details.open)}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Delete your account?</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <p>This removes your name and email from isBatak labs and logs you out. You can log in again any time.</p>
              {status === "failed" && (
                <styled.p role="alert" mt="3" textStyle="sm" color="fg.error">
                  Your account wasn&apos;t deleted. Try again.
                </styled.p>
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="red" disabled={status === "pending"} onClick={deleteAccount}>
                Delete account
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function AccountMenu() {
  const { data, isPending } = authClient.useSession()
  const [deleting, setDeleting] = useState(false)

  if (!data) {
    return (
      <Button variant="ghost" size="xs" visibility={isPending ? "hidden" : undefined} onClick={() => logIn()}>
        Log in
      </Button>
    )
  }

  const logOut = async () => {
    const { error } = await authClient.signOut()
    if (!error) window.location.reload()
  }

  return (
    <>
      <Menu.Root
        positioning={{ placement: "bottom-end" }}
        onSelect={(details) => (details.value === "delete" ? setDeleting(true) : logOut())}
      >
        <Menu.Trigger asChild>
          <Button variant="ghost" size="xs" px="0" icon aria-label="Account">
            <Avatar.Root size="2xs">
              <Avatar.Fallback name={data.user.name} />
            </Avatar.Root>
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="52">
              <Menu.ItemGroup>
                <Menu.ItemGroupLabel>{data.user.email}</Menu.ItemGroupLabel>
                <Menu.Item value="log-out">Log out</Menu.Item>
              </Menu.ItemGroup>
              <Menu.Separator />
              <Menu.Item value="delete" color="fg.error">
                Delete account
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      <DeleteAccountDialog open={deleting} onOpenChange={setDeleting} />
    </>
  )
}
