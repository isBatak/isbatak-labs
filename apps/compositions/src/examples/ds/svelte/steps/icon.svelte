<script lang="ts">
  import { Button, ButtonGroup } from "@isbatak/svelte-ui/button"
  import { Icon } from "@isbatak/svelte-ui/icon"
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
      <Steps.Indicator>
        <Icon name="mail" />
      </Steps.Indicator>
      <Steps.Title>Contact</Steps.Title>
      <Steps.Separator />
    </Steps.Item>
    <Steps.Item value="shipping">
      <Steps.Indicator>
        <Icon name="package" />
      </Steps.Indicator>
      <Steps.Title>Shipping</Steps.Title>
      <Steps.Separator />
    </Steps.Item>
    <Steps.Item value="payment">
      <Steps.Indicator>
        <Icon name="lock" />
      </Steps.Indicator>
      <Steps.Title>Payment</Steps.Title>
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
