<script lang="ts">
  import { Button, ButtonGroup } from "@isbatak/svelte-ui/button"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Steps } from "@isbatak/svelte-ui/steps"

  const items = [
    { value: "contact", title: "Contact" },
    { value: "shipping", title: "Shipping" },
    { value: "payment", title: "Payment" },
  ]
</script>

<Steps.Root {items}>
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
    <Steps.PrevTrigger>
      {#snippet asChild(props)}
        <Button {...props()}>Prev</Button>
      {/snippet}
    </Steps.PrevTrigger>
    <Steps.NextTrigger>
      {#snippet asChild(props)}
        <Button {...props()}>Next</Button>
      {/snippet}
    </Steps.NextTrigger>
  </ButtonGroup>
</Steps.Root>
