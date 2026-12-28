export const voidTags = new Set<string>(
  "area base br col embed hr img input link meta param source track wbr".split(" "),
)

/** The tags inside an `<svg>`, which a component has to create in its namespace. */
export const svgTags = new Set<string>(
  "circle clipPath defs ellipse foreignObject g image line linearGradient marker mask path pattern polygon polyline radialGradient rect stop symbol text tspan use".split(
    " ",
  ),
)
