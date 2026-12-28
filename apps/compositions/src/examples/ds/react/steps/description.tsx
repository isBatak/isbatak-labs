import { Button, ButtonGroup } from "@isbatak/react-ui/button"
import { Steps } from "@isbatak/react-ui/steps"
import { Stack } from "styled-system/jsx"

const items = [
  { value: "contact", title: "Contact" },
  { value: "shipping", title: "Shipping" },
  { value: "payment", title: "Payment" },
]

export function StepsDescriptionDemo() {
  return (
    <Steps.Root items={items}>
      <Steps.List>
        <Steps.Item value="contact">
          <Steps.Indicator />
          <Stack gap="0">
            <Steps.Title>Contact</Steps.Title>
            <Steps.Description>Email and phone</Steps.Description>
          </Stack>
          <Steps.Separator />
        </Steps.Item>
        <Steps.Item value="shipping">
          <Steps.Indicator />
          <Stack gap="0">
            <Steps.Title>Shipping</Steps.Title>
            <Steps.Description>Address and delivery</Steps.Description>
          </Stack>
          <Steps.Separator />
        </Steps.Item>
        <Steps.Item value="payment">
          <Steps.Indicator />
          <Stack gap="0">
            <Steps.Title>Payment</Steps.Title>
            <Steps.Description>Card or invoice</Steps.Description>
          </Stack>
          <Steps.Separator />
        </Steps.Item>
      </Steps.List>
      <Steps.Content value="contact">Tell us how to reach you.</Steps.Content>
      <Steps.Content value="shipping">Choose where the order goes.</Steps.Content>
      <Steps.Content value="payment">Pick how you'd like to pay.</Steps.Content>
      <Steps.CompletedContent>All steps are complete.</Steps.CompletedContent>
      <ButtonGroup size="sm" variant="outline">
        <Steps.PrevTrigger asChild>
          <Button>Prev</Button>
        </Steps.PrevTrigger>
        <Steps.NextTrigger asChild>
          <Button>Next</Button>
        </Steps.NextTrigger>
      </ButtonGroup>
    </Steps.Root>
  )
}
