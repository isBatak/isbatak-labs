import { ProgressCircle } from "@isbatak/react-ui/progress-circle"

export function ProgressCircleDemo() {
  return (
    <ProgressCircle.Root value={65}>
      <ProgressCircle.Circle>
        <ProgressCircle.Track />
        <ProgressCircle.Range />
      </ProgressCircle.Circle>
    </ProgressCircle.Root>
  )
}
