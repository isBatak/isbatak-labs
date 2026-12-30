<script setup lang="ts">
import { Autocomplete, createListCollection } from "@isbatak/vue-ui/autocomplete"
import { Stack } from "@isbatak/vue-ui/stack"

const painters = createListCollection({ items: ["Claude Monet", "Edgar Degas", "Berthe Morisot"] })
</script>

<template>
  <Stack gap="4" w="full" maxW="xs">
    <Autocomplete.Root :collection="painters" mode="none" :openOnClick="true" size="xs">
      <Autocomplete.Label>size xs</Autocomplete.Label>
      <Autocomplete.Control>
        <Autocomplete.Input placeholder="Type a name" />
        <Autocomplete.IndicatorGroup>
          <Autocomplete.ClearTrigger />
        </Autocomplete.IndicatorGroup>
      </Autocomplete.Control>
      <Teleport to="body">
        <Autocomplete.Positioner>
          <Autocomplete.Content>
            <Autocomplete.List>
              <Autocomplete.Item item="Claude Monet">
                <Autocomplete.ItemText>Claude Monet</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Edgar Degas">
                <Autocomplete.ItemText>Edgar Degas</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Berthe Morisot">
                <Autocomplete.ItemText>Berthe Morisot</Autocomplete.ItemText>
              </Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Teleport>
    </Autocomplete.Root>
    <Autocomplete.Root :collection="painters" mode="none" :openOnClick="true" size="sm">
      <Autocomplete.Label>size sm</Autocomplete.Label>
      <Autocomplete.Control>
        <Autocomplete.Input placeholder="Type a name" />
        <Autocomplete.IndicatorGroup>
          <Autocomplete.ClearTrigger />
        </Autocomplete.IndicatorGroup>
      </Autocomplete.Control>
      <Teleport to="body">
        <Autocomplete.Positioner>
          <Autocomplete.Content>
            <Autocomplete.List>
              <Autocomplete.Item item="Claude Monet">
                <Autocomplete.ItemText>Claude Monet</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Edgar Degas">
                <Autocomplete.ItemText>Edgar Degas</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Berthe Morisot">
                <Autocomplete.ItemText>Berthe Morisot</Autocomplete.ItemText>
              </Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Teleport>
    </Autocomplete.Root>
    <Autocomplete.Root :collection="painters" mode="none" :openOnClick="true" size="md">
      <Autocomplete.Label>size md</Autocomplete.Label>
      <Autocomplete.Control>
        <Autocomplete.Input placeholder="Type a name" />
        <Autocomplete.IndicatorGroup>
          <Autocomplete.ClearTrigger />
        </Autocomplete.IndicatorGroup>
      </Autocomplete.Control>
      <Teleport to="body">
        <Autocomplete.Positioner>
          <Autocomplete.Content>
            <Autocomplete.List>
              <Autocomplete.Item item="Claude Monet">
                <Autocomplete.ItemText>Claude Monet</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Edgar Degas">
                <Autocomplete.ItemText>Edgar Degas</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Berthe Morisot">
                <Autocomplete.ItemText>Berthe Morisot</Autocomplete.ItemText>
              </Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Teleport>
    </Autocomplete.Root>
    <Autocomplete.Root :collection="painters" mode="none" :openOnClick="true" size="lg">
      <Autocomplete.Label>size lg</Autocomplete.Label>
      <Autocomplete.Control>
        <Autocomplete.Input placeholder="Type a name" />
        <Autocomplete.IndicatorGroup>
          <Autocomplete.ClearTrigger />
        </Autocomplete.IndicatorGroup>
      </Autocomplete.Control>
      <Teleport to="body">
        <Autocomplete.Positioner>
          <Autocomplete.Content>
            <Autocomplete.List>
              <Autocomplete.Item item="Claude Monet">
                <Autocomplete.ItemText>Claude Monet</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Edgar Degas">
                <Autocomplete.ItemText>Edgar Degas</Autocomplete.ItemText>
              </Autocomplete.Item>
              <Autocomplete.Item item="Berthe Morisot">
                <Autocomplete.ItemText>Berthe Morisot</Autocomplete.ItemText>
              </Autocomplete.Item>
            </Autocomplete.List>
          </Autocomplete.Content>
        </Autocomplete.Positioner>
      </Teleport>
    </Autocomplete.Root>
  </Stack>
</template>
