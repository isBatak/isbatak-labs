import { Slider } from "@isbatak/solid-ui/slider"
import { Stack } from "@isbatak/solid-ui/stack"

export function SliderFieldDemo() {
  return (
    <Stack gap="6" width="full" maxW="sm">
      <Slider.Root variant="field" defaultValue={[10, 430]} min={0} max={500} step={10}>
        <Slider.Label>Auto-approve expenses</Slider.Label>
        <Slider.ValueText>
          <Slider.Context>
            {(slider) => (
              <>
                ${slider().value[0]} – ${slider().value[1]}
              </>
            )}
          </Slider.Context>
        </Slider.ValueText>
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumbs />
          <Slider.Marks
            marks={[
              { value: 0, label: "$0" },
              { value: 500, label: "$500" },
            ]}
          />
        </Slider.Control>
      </Slider.Root>
      <Slider.Root variant="field" defaultValue={[0.45]} min={0} max={1} step={0.05}>
        <Slider.Label>Opacity</Slider.Label>
        <Slider.ValueText />
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumbs />
          <Slider.Marks marks={[0.25, 0.5, 0.75]} />
        </Slider.Control>
      </Slider.Root>
      <Slider.Root variant="field" defaultValue={[50]} min={0} max={100}>
        <Slider.Label>Blur</Slider.Label>
        <Slider.ValueText />
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumbs />
        </Slider.Control>
      </Slider.Root>
      <Slider.Root variant="field" defaultValue={[8]} min={0} max={10} step={0.5}>
        <Slider.Label>Saturation</Slider.Label>
        <Slider.ValueText />
        <Slider.Control>
          <Slider.Track>
            <Slider.Range />
          </Slider.Track>
          <Slider.Thumbs />
        </Slider.Control>
      </Slider.Root>
    </Stack>
  )
}
