<script setup lang="ts">
import { Autocomplete, createListCollection, useFilter } from "@isbatak/vue-ui/autocomplete"
import { computed, ref } from "vue"

const painters = [
  { label: "Claude Monet", value: "monet", movement: "Impressionism" },
  { label: "Berthe Morisot", value: "morisot", movement: "Impressionism" },
  { label: "Paul Cézanne", value: "cezanne", movement: "Post-Impressionism" },
  { label: "Paul Gauguin", value: "gauguin", movement: "Post-Impressionism" },
  { label: "Johannes Vermeer", value: "vermeer", movement: "Dutch Golden Age" },
  { label: "Judith Leyster", value: "leyster", movement: "Dutch Golden Age" },
]

const filters = useFilter({ sensitivity: "base" })
const value = ref("")
const collection = computed(() =>
  createListCollection({
    items: painters.filter((painter) => filters.contains(painter.label, value.value)),
    groupBy: (painter) => painter.movement,
  }),
)
</script>

<template>
  <Autocomplete.Root :collection="collection" v-model="value" maxW="xs">
    <Autocomplete.Label>Painter</Autocomplete.Label>
    <Autocomplete.Control>
      <Autocomplete.Input placeholder="Type a name" />
      <Autocomplete.IndicatorGroup>
        <Autocomplete.ClearTrigger />
        <Autocomplete.Trigger />
      </Autocomplete.IndicatorGroup>
    </Autocomplete.Control>
    <Teleport to="body">
      <Autocomplete.Positioner>
        <Autocomplete.Content>
          <Autocomplete.Empty>No painters found</Autocomplete.Empty>
          <Autocomplete.List>
            <Autocomplete.ItemGroup v-for="[movement, group] in collection.group()" :key="movement">
              <Autocomplete.ItemGroupLabel>{{ movement }}</Autocomplete.ItemGroupLabel>
              <Autocomplete.Item v-for="painter in group" :key="painter.value" :item="painter">
                <Autocomplete.ItemText>{{ painter.label }}</Autocomplete.ItemText>
              </Autocomplete.Item>
            </Autocomplete.ItemGroup>
          </Autocomplete.List>
        </Autocomplete.Content>
      </Autocomplete.Positioner>
    </Teleport>
  </Autocomplete.Root>
</template>
