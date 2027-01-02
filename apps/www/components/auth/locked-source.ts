import type { ApiId, FrameworkId, StylingId } from "../docs/variant"
import type { DsFrameworkId } from "../ds/ds-framework"

export interface LockedFile {
  name: string
  lang: string
  code: string
}

export const dsSource = (framework: DsFrameworkId, id: string) => `ds/${framework}/${id}`

export const demoFileSource = (id: string) => `demo/${id}`

export const blockExampleSource = (slug: string) => `block/example/${slug}`

export const blockInstallSource = (slug: string) => `block/install/${slug}`

export const exampleSource = (framework: FrameworkId, styling: StylingId, api: ApiId, id: string) =>
  `example/${framework}/${styling}/${api}/${id}`
