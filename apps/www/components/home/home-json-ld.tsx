import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "../docs/site-url"
import { REPO_URL, REQUEST_URL, X_URL } from "../layout/site-links"

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      sameAs: [REPO_URL, X_URL],
      contactPoint: { "@type": "ContactPoint", contactType: "technical support", url: REQUEST_URL },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
}

export function HomeJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c") }}
    />
  )
}
