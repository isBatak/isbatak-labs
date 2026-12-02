import { readdir, readFile } from "node:fs/promises"
import { extname, join, relative } from "node:path"
import { constants, gzipSync } from "node:zlib"

export interface AssetSize {
  file: string
  bytes: number
  gzipBytes: number
}

export interface BundleSize {
  files: AssetSize[]
  js: { bytes: number; gzipBytes: number }
  css: { bytes: number; gzipBytes: number }
  total: { bytes: number; gzipBytes: number }
}

const measured = new Set([".js", ".mjs", ".css"])

const listFiles = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name)
      return entry.isDirectory() ? listFiles(path) : Promise.resolve([path])
    }),
  )
  return nested.flat()
}

export const gzipSize = (content: Uint8Array) => gzipSync(content, { level: constants.Z_BEST_COMPRESSION }).byteLength

const sum = (files: readonly AssetSize[]) => ({
  bytes: files.reduce((total, file) => total + file.bytes, 0),
  gzipBytes: files.reduce((total, file) => total + file.gzipBytes, 0),
})

export async function measureBundle(outDir: string): Promise<BundleSize> {
  const paths = (await listFiles(outDir)).filter((path) => measured.has(extname(path))).sort()
  if (paths.length === 0) throw new Error(`No JS or CSS assets in ${outDir}; build the variant first`)
  const files = await Promise.all(
    paths.map(async (path) => {
      const content = await readFile(path)
      return { file: relative(outDir, path), bytes: content.byteLength, gzipBytes: gzipSize(content) }
    }),
  )
  return {
    files,
    js: sum(files.filter((file) => extname(file.file) !== ".css")),
    css: sum(files.filter((file) => extname(file.file) === ".css")),
    total: sum(files),
  }
}
