declare module "svelte/internal/client"
declare module "svelte/internal/server"
declare module "*.html?raw" {
  const html: string
  export default html
}
