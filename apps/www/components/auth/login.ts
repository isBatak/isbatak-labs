"use client"

import { authClient } from "./auth-client"

const RETURN_KEY = "login-return"

export async function logIn(source?: string) {
  if (source) sessionStorage.setItem(RETURN_KEY, source)
  const { pathname, search, hash } = window.location
  const callbackURL = `${pathname}${search}${hash}`
  const { error } = await authClient.signIn.social({ provider: "google", callbackURL, errorCallbackURL: callbackURL })
  if (error) sessionStorage.removeItem(RETURN_KEY)
  return !error
}

export function takeLoginReturn(source: string) {
  if (sessionStorage.getItem(RETURN_KEY) !== source) return false
  sessionStorage.removeItem(RETURN_KEY)
  return true
}
