import { Analytics } from "@vercel/analytics/next"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import type { ReactNode } from "react"

import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "../components/docs/site-url"
import { Providers } from "../components/providers"
import { defaultSiteRadius } from "../components/radius-preference"
import { preloadIconSprite } from "../components/ui/icon"
import "./globals.css"

const body = Inter({ subsets: ["latin"], variable: "--font-body" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" })

export const ensureStatic = "navigation"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  preloadIconSprite()

  return (
    <html
      lang="en"
      className={`${body.variable} ${mono.variable}`}
      data-radius={defaultSiteRadius}
      suppressHydrationWarning
    >
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  )
}
