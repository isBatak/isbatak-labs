import { styled } from "styled-system/jsx"

import { pageMetadata } from "../../../components/docs/page-metadata"
import { Section } from "../../../components/home/section"
import { REQUEST_URL, X_URL } from "../../../components/layout/site-links"
import { Prose } from "../../../components/ui/prose"

export const metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy",
  description: "What isBatak labs saves when you log in with Google, why, and how to delete it.",
})

export default function PrivacyPage() {
  return (
    <Section>
      <styled.article maxW="2xl" mx="auto" pt={{ base: "16", md: "28" }} pb="24">
        <styled.h1 textStyle={{ base: "4xl", md: "5xl" }} fontWeight="semibold" letterSpacing="tight">
          Privacy
        </styled.h1>
        <styled.p mt="4" color="fg.muted" textStyle="md" lineHeight="1.8">
          You can read the docs and try every demo without an account. Logging in with Google is only needed to see some
          of the code.
        </styled.p>
        <Prose>
          <h2>What is saved when you log in</h2>
          <ul>
            <li>Your name and email address, and whether Google has verified that address.</li>
            <li>The ID Google gives your account, so the site recognizes you next time.</li>
            <li>When you logged in, and a random ID for each device you are logged in on.</li>
          </ul>
          <p>
            The site doesn&apos;t save your profile picture, IP address, browser details or any Google access token. It
            can&apos;t read anything else in your Google account.
          </p>
          <h2>What it is used for</h2>
          <p>
            To keep you logged in and to know who uses the site. Your details aren&apos;t sold or used for advertising.
          </p>
          <h2>Who else handles it</h2>
          <p>
            Google handles the login. Vercel hosts the site, and a hosted Postgres database stores the details above.
            Like any web host, Vercel handles technical data such as your IP address when a page is requested. Vercel
            Web Analytics counts page visits without cookies.
          </p>
          <h2>Cookies</h2>
          <p>
            Login cookies keep you logged in. Preference cookies remember choices such as your framework. There are no
            advertising cookies.
          </p>
          <h2>Delete your account</h2>
          <p>
            Open the account menu in the header and choose Delete account. Your details are removed right away. If you
            can&apos;t log in, or you have a question, send a message on{" "}
            <a href={X_URL} target="_blank" rel="noopener">
              X
            </a>{" "}
            or{" "}
            <a href={REQUEST_URL} target="_blank" rel="noopener">
              open an issue on GitHub
            </a>
            . Issues are public, so leave personal details out.
          </p>
        </Prose>
      </styled.article>
    </Section>
  )
}
