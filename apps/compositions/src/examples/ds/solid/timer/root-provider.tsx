import { Icon, StartIcon } from "@isbatak/solid-ui/icon"
import { Stack } from "@isbatak/solid-ui/stack"
import { Text } from "@isbatak/solid-ui/text"
import { Timer, useTimer } from "@isbatak/solid-ui/timer"

export function TimerRootProviderDemo() {
  const timer = useTimer({ targetMs: 60 * 60 * 1000 })

  return (
    <Stack gap="3" align="flex-start">
      <Text textStyle="sm" color="fg.muted">
        Running: {timer.api().running ? "yes" : "no"}
      </Text>
      <Timer.RootProvider value={timer}>
        <Timer.Area>
          <Timer.ItemGroup>
            <Timer.Item type="hours" />
            <Timer.ItemLabel>hours</Timer.ItemLabel>
          </Timer.ItemGroup>
          <Timer.Separator>:</Timer.Separator>
          <Timer.ItemGroup>
            <Timer.Item type="minutes" />
            <Timer.ItemLabel>minutes</Timer.ItemLabel>
          </Timer.ItemGroup>
          <Timer.Separator>:</Timer.Separator>
          <Timer.ItemGroup>
            <Timer.Item type="seconds" />
            <Timer.ItemLabel>seconds</Timer.ItemLabel>
          </Timer.ItemGroup>
        </Timer.Area>
        <Timer.Control>
          <Timer.ActionTrigger action="start">
            <StartIcon asChild={(iconProps) => <Icon {...iconProps()} name="play" />} />
            Start
          </Timer.ActionTrigger>
          <Timer.ActionTrigger action="resume">
            <StartIcon asChild={(iconProps) => <Icon {...iconProps()} name="play" />} />
            Resume
          </Timer.ActionTrigger>
          <Timer.ActionTrigger action="pause">
            <StartIcon asChild={(iconProps) => <Icon {...iconProps()} name="pause" />} />
            Pause
          </Timer.ActionTrigger>
          <Timer.ActionTrigger action="reset">
            <StartIcon asChild={(iconProps) => <Icon {...iconProps()} name="undo" />} />
            Reset
          </Timer.ActionTrigger>
        </Timer.Control>
      </Timer.RootProvider>
    </Stack>
  )
}
