import dsApi from "../../data/ds-api.json"
import type { ApiMember } from "../docs/api-table"

interface DsPart {
  name: string
  props: Record<string, ApiMember>
}

interface DsComponentApi {
  parts: DsPart[]
  variants: Record<string, { values: string[]; defaultValue?: string }>
}

export const apiOf = (slug: string) => (dsApi as unknown as Record<string, DsComponentApi | undefined>)[slug]
