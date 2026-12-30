<script lang="ts">
  import NumberFlowDigitCell from "./number-flow-digit-cell.svelte"
  import NumberFlowDigitTrack from "./number-flow-digit-track.svelte"
  import NumberFlowDigit from "./number-flow-digit.svelte"
  import { NumberFlow } from "./number-flow-parts"
  import NumberFlowSymbol from "./number-flow-symbol.svelte"
  import NumberFlowValueText from "./number-flow-value-text.svelte"

  const scope = NumberFlow.useContext()!
</script>

<NumberFlowValueText />
{#each scope.api.segments as segment (segment.key)}{#if segment.kind === "digit"}<NumberFlowDigit {segment}
      ><NumberFlowDigitTrack {segment}
        >{#each scope.api.digitCells as cell (cell.index)}<NumberFlowDigitCell {segment} {cell}>{cell.glyph}</NumberFlowDigitCell>{/each}</NumberFlowDigitTrack
      ></NumberFlowDigit
    >{:else}<NumberFlowSymbol {segment}>{segment.value}</NumberFlowSymbol>{/if}{/each}
