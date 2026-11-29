<!-- Design System UI: Skeleton Loader (Rule 19) -->
<script>
  /** @type {{ lines?: number, class?: string }} */
  let { lines = 3, class: className = '' } = $props();
</script>

<div class="space-y-3 {className}" aria-busy="true" aria-label="Loading content">
  {#each Array(lines) as _, i}
    <div class="skeleton h-4 {i === lines - 1 ? 'w-2/3' : 'w-full'}"></div>
  {/each}
</div>
