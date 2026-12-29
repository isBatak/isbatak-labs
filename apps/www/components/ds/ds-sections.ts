export type DsSection = "components" | "styles" | "icons"

export const sectionLabels: Record<DsSection, string> = {
  components: "Components",
  styles: "Styles",
  icons: "Icons",
}

export function sectionOf(pathname: string): DsSection {
  if (pathname.startsWith("/ds/styles")) return "styles"
  if (pathname.startsWith("/ds/icons")) return "icons"
  return "components"
}
