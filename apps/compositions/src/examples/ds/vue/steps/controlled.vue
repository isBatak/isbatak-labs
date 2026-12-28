<script setup lang="ts">
import { Button, ButtonGroup } from "@isbatak/vue-ui/button"
import { Steps } from "@isbatak/vue-ui/steps"
import { ref } from "vue"

const items = [
  { value: "contact", title: "Contact", completed: true },
  { value: "shipping", title: "Shipping" },
  { value: "payment", title: "Payment" },
]

const value = ref("shipping")
</script>

<template>
  <Steps.Root :items="items" v-model="value">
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
  </Steps.Root>
</template>
