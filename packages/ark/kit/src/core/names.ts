export const capitalize = (name: string) => name.charAt(0).toUpperCase() + name.slice(1)

export const pascal = (name: string) => name.split("-").map(capitalize).join("")
