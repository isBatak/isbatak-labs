import { Stack } from "@isbatak/solid-ui/stack"
import { Steps } from "@isbatak/solid-ui/steps"

const items = [
  { value: "contact", title: "Contact", completed: true },
  { value: "shipping", title: "Shipping" },
  { value: "payment", title: "Payment" },
]

export function StepsSizesDemo() {
  return (
    <Stack gap="10">
      <Steps.Root items={items} size="sm" defaultValue="shipping">
        <Steps.List>
          <Steps.Item value="contact">
            <Steps.Indicator />
            <Steps.Title>Contact</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item value="shipping">
            <Steps.Indicator />
            <Steps.Title>Shipping</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item value="payment">
            <Steps.Indicator />
            <Steps.Title>Payment</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
        </Steps.List>
      </Steps.Root>
      <Steps.Root items={items} size="md" defaultValue="shipping">
        <Steps.List>
          <Steps.Item value="contact">
            <Steps.Indicator />
            <Steps.Title>Contact</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item value="shipping">
            <Steps.Indicator />
            <Steps.Title>Shipping</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item value="payment">
            <Steps.Indicator />
            <Steps.Title>Payment</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
        </Steps.List>
      </Steps.Root>
      <Steps.Root items={items} size="lg" defaultValue="shipping">
        <Steps.List>
          <Steps.Item value="contact">
            <Steps.Indicator />
            <Steps.Title>Contact</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item value="shipping">
            <Steps.Indicator />
            <Steps.Title>Shipping</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item value="payment">
            <Steps.Indicator />
            <Steps.Title>Payment</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
        </Steps.List>
      </Steps.Root>
    </Stack>
  )
}
