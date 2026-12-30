<script setup lang="ts">
import { Autocomplete, createListCollection, useFilter } from "@isbatak/vue-ui/autocomplete"
import { computed, ref } from "vue"

const painters = ["Claude Monet", "Edgar Degas", "Berthe Morisot", "Paul Cézanne", "Mary Cassatt", "Camille Pissarro"]

const filters = useFilter({ sensitivity: "base" })
const value = ref("")
const collection = computed(() =>
  createListCollection({ items: painters.filter((painter) => filters.contains(painter, value.value)) }),
)
</script>

<template>
  <Autocomplete.Root :collection="collection" :autoHighlight="true" v-model="value" maxW="xs">
    <Autocomplete.Label>Painter</Autocomplete.Label>
    <Autocomplete.Control>
      <Autocomplete.Input placeholder="Type a name" />
      <Autocomplete.IndicatorGroup>
        <Autocomplete.ClearTrigger />
      </Autocomplete.IndicatorGroup>
    </Autocomplete.Control>
    <Teleport to="body">
      <Autocomplete.Positioner>
        <Autocomplete.Content>
          <Autocomplete.Empty>No painters found</Autocomplete.Empty>
          <Autocomplete.List>
            <Autocomplete.Item v-for="painter in collection.items" :key="painter" :item="painter">
              <Autocomplete.ItemText>{{ painter }}</Autocomplete.ItemText>
            </Autocomplete.Item>
          </Autocomplete.List>
        </Autocomplete.Content>
      </Autocomplete.Positioner>
    </Teleport>
  </Autocomplete.Root>
</template>
