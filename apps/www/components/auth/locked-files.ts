import manifest from "@isbatak/compositions/manifest.json"

import { getBlock } from "../blocks/block-meta"
import { blockSource } from "../blocks/block-source"
import { demoSource } from "../ds/demo-source"
import type { LockedFile } from "./locked-source"

type Files = LockedFile[] | undefined

const own = <T>(record: Record<string, T> | undefined, key: string | undefined) =>
  record && key && Object.hasOwn(record, key) ? record[key] : undefined

function dsFiles([framework, ...id]: string[]): Files {
  const demo = manifest.ds.find((entry) => entry.id === id.join("/"))
  const file = own(demo?.frameworks as Record<string, { lang: string; code: string }> | undefined, framework)
  return file && [{ name: id.join("/"), lang: file.lang, code: file.code }]
}

async function demoFiles(id: string[]): Promise<Files> {
  if (id.length > 2 || !id.every((part) => /^[a-z0-9-]+$/.test(part))) return undefined
  const name = id.join("/")
  const code = await demoSource(name).catch(() => undefined)
  return code === undefined ? undefined : [{ name, lang: "tsx", code }]
}

async function blockFiles([kind, slug]: string[]): Promise<Files> {
  const block = slug ? getBlock(slug) : undefined
  if (!block || (kind !== "example" && kind !== "install")) return undefined
  const names = kind === "example" && block.example ? [block.example, ...block.files] : block.files
  return Promise.all(
    names.map(async (name) => ({
      name,
      lang: "tsx",
      code: await blockSource(name, { keepDirectives: kind === "install" }),
    })),
  )
}

function exampleFiles([framework, styling, api, id]: string[]): Files {
  const apis = manifest.examples.find((entry) => entry.id === id)?.apis as
    | Record<string, Record<string, Record<string, { files: LockedFile[] }>>>
    | undefined
  const files = own(own(own(apis, api), framework), styling)?.files
  return files?.map(({ name, lang, code }) => ({ name, lang, code }))
}

export async function lockedFiles([kind, ...rest]: string[]): Promise<Files> {
  if (kind === "ds") return dsFiles(rest)
  if (kind === "demo") return demoFiles(rest)
  if (kind === "block") return blockFiles(rest)
  if (kind === "example") return exampleFiles(rest)
  return undefined
}
