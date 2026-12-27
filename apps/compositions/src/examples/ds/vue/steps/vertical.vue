<script setup lang="ts">
import { Button, ButtonGroup } from "@isbatak/vue-ui/button"
import { Stack } from "@isbatak/vue-ui/stack"
import { Steps } from "@isbatak/vue-ui/steps"

const items = [
  { value: "contact", title: "Contact" },
  { value: "shipping", title: "Shipping" },
  { value: "payment", title: "Payment" },
]
</script>

<template>
  <Steps.Root :items="items" orientation="vertical" h="96">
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
    <Stack gap="4" alignItems="flex-start">
      <Steps.Content value="contact">Tell us how to reach you.</Steps.Content>
      <Steps.Content value="shipping">Choose where the order goes.</Steps.Content>
      <Steps.Content value="payment">Pick how you'd like to pay.</Steps.Content>
      <Steps.CompletedContent>All steps are complete.</Steps.CompletedContent>
      <ButtonGroup size="sm" variant="outline">
        <Steps.PrevTrigger :asChild="true">
          <Button>Prev</Button>
        </Steps.PrevTrigger>
        <Steps.NextTrigger :asChild="true">
          <Button>Next</Button>
        </Steps.NextTrigger>
      </ButtonGroup>
    </Stack>
  </Steps.Root>
</template>
