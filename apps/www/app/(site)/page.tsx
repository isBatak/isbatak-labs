import { pageMetadata } from "../../components/docs/page-metadata"
import { homePage } from "../../components/docs/site-pages"
import { HomeJsonLd } from "../../components/home/home-json-ld"
import { Hero } from "../../components/home/hero"
import { IconsPromo } from "../../components/home/icons-promo"
import { PandaTurbopackPromo } from "../../components/home/panda-turbopack-promo"
import { SponsorCta } from "../../components/home/sponsor-cta"
import { Sponsors } from "../../components/home/sponsors"
import { StackPreferences } from "../../components/home/stack-preferences"

export const metadata = { ...pageMetadata(homePage), title: { absolute: homePage.title } }

export default function Home() {
  return (
    <>
      <HomeJsonLd />
      <Hero />
      <StackPreferences />
      <PandaTurbopackPromo />
      <IconsPromo />
      <Sponsors />
      <SponsorCta />
    </>
  )
}
