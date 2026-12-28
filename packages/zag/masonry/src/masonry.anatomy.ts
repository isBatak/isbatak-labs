import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("masonry").parts("root", "item")

export const parts = anatomy.build()
