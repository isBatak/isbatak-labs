import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("caliper").parts(
  "root",
  "canvas",
  "caption",
  "frame",
  "subject",
  "dimension",
  "dimensionLabel",
  "outline",
  "hatch",
  "legend",
  "legendItem",
  "legendSwatch",
  "callout",
  "calloutLeader",
  "calloutAnchor",
  "calloutLabel",
  "calloutTitle",
  "calloutDescription",
  "radius",
  "radiusGauge",
  "radiusTrack",
  "radiusArc",
  "radiusLine",
  "radiusCenter",
  "radiusLabel",
  "iconGrid",
  "iconGridLayer",
  "overlayTrigger",
)

export const parts = anatomy.build()
