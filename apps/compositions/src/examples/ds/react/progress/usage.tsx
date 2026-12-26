import { Progress } from "@isbatak/react-ui/progress"

export function ProgressDemo() {
  return (
    <Progress.Root value={40} w="full" maxW="xs">
      <Progress.Track>
        <Progress.Range />
      </Progress.Track>
    </Progress.Root>
  )
}
