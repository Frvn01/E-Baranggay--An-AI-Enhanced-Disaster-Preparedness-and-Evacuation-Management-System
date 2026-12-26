<!-- Evacuation map: real street map when online, drawn barangay map as the offline fallback. -->
<script>
  import { onMount } from 'svelte';
  import StreetMap from './StreetMap.svelte';
  import BarangayMap from './BarangayMap.svelte';

  /**
   * @type {{
   *   centers: any[],
   *   compact?: boolean,
   *   tall?: boolean,
   *   onSelectCenter?: (center: any) => void
   * }}
   */
  let { centers, compact = false, tall = false, onSelectCenter } = $props();

  /** 'street' needs internet; 'drawn' always works. */
  let mode = $state(/** @type {'street' | 'drawn'} */ ('drawn'));
  let online = $state(true);
  let tilesFailed = $state(false);
  let ready = $state(false);

  onMount(() => {
    online = navigator.onLine;
    mode = online ? 'street' : 'drawn';
    ready = true;
    const up = () => (online = true);
    const down = () => {
      online = false;
      mode = 'drawn';
    };
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  });

  function handleTilesFailed() {
    tilesFailed = true;
    mode = 'drawn';
  }

  let streetDisabled = $derived(!online);
</script>

<div class="card p-2 sm:p-3 space-y-3">
  <div class="flex flex-wrap items-center justify-between gap-2 px-1">
    <div class="segmented" role="tablist" aria-label="Map type">
      <button type="button" role="tab" aria-selected={mode === 'street'} disabled={streetDisabled} onclick={() => { tilesFailed = false; mode = 'street'; }}>
        Street map
      </button>
      <button type="button" role="tab" aria-selected={mode === 'drawn'} onclick={() => (mode = 'drawn')}>
        Barangay map
      </button>
    </div>
    <span class="text-xs text-subtle">
      {#if !online}
        Offline: showing the barangay map
      {:else if tilesFailed}
        Street map could not load: showing the barangay map
      {:else if mode === 'street'}
        Live street map · tap a pin for details
      {:else}
        Works without internet · shows routes and hazard zones
      {/if}
    </span>
  </div>

  {#if mode === 'street' && ready}
    <StreetMap {centers} {tall} onTilesFailed={handleTilesFailed} />
  {:else}
    <BarangayMap {centers} {compact} {onSelectCenter} />
  {/if}
</div>
