import { readFile, writeFile } from "node:fs/promises"

type Rgb = [number, number, number]

const palettes = ["gray", "red", "orange", "green", "blue", "yellow", "teal", "purple", "pink", "cyan"]
const lightPage = "25"
const darkPage = "975"
const lastLightStep = 500

const file = new URL("../src/theme/tokens/colors.ts", import.meta.url)

const step =
  /\n {4}"(\d+)": \{\n(?: {6}value: "(#[0-9a-fA-F]{6})",\n| {6}DEFAULT: \{\n {8}value: "(#[0-9a-fA-F]{6})",\n {6}\},\n {6}alpha: \{\n {8}value: "[^"]*",\n {6}\},\n) {4}\},/g

function rgb(hex: string): Rgb {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as Rgb
}

function alphaOver(solid: Rgb, page: Rgb) {
  const needed = solid.map((s, i) => {
    const b = page[i]
    if (s < b) return (b - s) / b
    if (s > b) return (s - b) / (255 - b)
    return 0
  })
  const alpha = Math.min(1, Math.ceil(Math.max(...needed) * 1000) / 1000)
  if (alpha === 0) return "transparent"
  const [r, g, b] = solid.map((s, i) => Math.round(Math.min(255, Math.max(0, (s - (1 - alpha) * page[i]) / alpha))))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function paletteRange(source: string, palette: string) {
  const start = source.indexOf(`\n  ${palette}: {\n`)
  const end = source.indexOf("\n  },\n", start)
  if (start === -1 || end === -1) throw new Error(`palette ${palette} not found`)
  return { start, end }
}

let source = await readFile(file, "utf8")

const gray = paletteRange(source, "gray")
const grays = new Map([...source.slice(gray.start, gray.end).matchAll(step)].map((m) => [m[1], m[2] ?? m[3]]))
const pages = { light: rgb(grays.get(lightPage) ?? ""), dark: rgb(grays.get(darkPage) ?? "") }

for (const palette of palettes) {
  const { start, end } = paletteRange(source, palette)
  const block = source.slice(start, end).replace(step, (_match, name: string, plain?: string, nested?: string) => {
    const hex = plain ?? nested ?? ""
    const page = Number(name) <= lastLightStep ? pages.light : pages.dark
    return `\n    "${name}": {\n      DEFAULT: {\n        value: "${hex}",\n      },\n      alpha: {\n        value: "${alphaOver(rgb(hex), page)}",\n      },\n    },`
  })
  source = source.slice(0, start) + block + source.slice(end)
}

await writeFile(file, source)
console.log(`alpha twins written for ${palettes.length} palettes`)
