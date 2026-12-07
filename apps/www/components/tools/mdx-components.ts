import type { MDXComponents } from "../mdx-content"
import {
  CaliperBoxModelDemo,
  CaliperCalloutDemo,
  CaliperColorDemo,
  CaliperDistanceDemo,
  CaliperIconGridDemo,
  CaliperLinesDemo,
  CaliperMarksDemo,
  CaliperPlacementDemo,
  CaliperReachDemo,
  CaliperScaleDemo,
} from "./caliper-demos"
import { CaliperMotionDemo } from "./caliper-motion-demo"
import { CaliperRadiusDemo, CaliperSegmentDemo } from "./caliper-radius-demo"
import { CodeFile, CodeFiles } from "./code-files"
import { DocTabs, Tab } from "./doc-tabs"
import { Editor, Editors } from "./editors"
import { Faq, FaqItem } from "./faq"
import { Kbd } from "./kbd"
import { PackageInstall } from "./package-install"
import { SetupPrompt } from "./setup-prompt"
import { Term } from "./term"

export const toolComponents: MDXComponents = {
  CaliperBoxModelDemo,
  CaliperCalloutDemo,
  CaliperColorDemo,
  CaliperDistanceDemo,
  CaliperIconGridDemo,
  CaliperLinesDemo,
  CaliperMarksDemo,
  CaliperMotionDemo,
  CaliperRadiusDemo,
  CaliperPlacementDemo,
  CaliperReachDemo,
  CaliperScaleDemo,
  CaliperSegmentDemo,
  CodeFile,
  CodeFiles,
  Editor,
  Editors,
  Faq,
  FaqItem,
  Kbd,
  PackageInstall,
  SetupPrompt,
  Tab,
  Tabs: DocTabs,
  Term,
}
