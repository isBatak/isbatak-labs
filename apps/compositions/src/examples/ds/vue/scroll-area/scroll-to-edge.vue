<script setup lang="ts">
import { Button, ButtonGroup } from "@isbatak/vue-ui/button"
import { ScrollArea, useScrollArea } from "@isbatak/vue-ui/scroll-area"
import { Stack } from "@isbatak/vue-ui/stack"

const scrollArea = useScrollArea()
const { api } = scrollArea
</script>

<template>
  <Stack gap="8" align="flex-start" maxW="xl">
    <ButtonGroup variant="outline" size="sm">
      <Button @click="api.scrollToEdge({ edge: 'bottom', behavior: 'smooth' })">Scroll to bottom</Button>
      <Button @click="api.scrollToEdge({ edge: 'top', behavior: 'smooth' })">Scroll to top</Button>
    </ButtonGroup>
    <ScrollArea.RootProvider :value="scrollArea" h="32" w="sm" maxW="full">
      <ScrollArea.Viewport>
        <ScrollArea.Content spaceY="4" textStyle="sm">
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
            placerat. In id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor.
          </p>
          <p>
            Pulvinar vivamus fringilla lacus nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer
            nunc posuere. Ut hendrerit semper vel class aptent taciti sociosqu.
          </p>
          <p>
            Ad litora torquent per conubia nostra inceptos himenaeos. Lorem ipsum dolor sit amet, consectetur adipiscing
            elit. Quisque faucibus ex sapien vitae pellentesque sem placerat.
          </p>
        </ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar />
    </ScrollArea.RootProvider>
  </Stack>
</template>
